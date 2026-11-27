import React, { useState, useMemo } from 'react';
import { 
  X, 
  Calendar, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  Database, 
  Clock, 
  TrendingUp, 
  Trophy, 
  Sparkles,
  ExternalLink,
  Tag
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { TradeRecord, TRADING_STRATEGIES } from '../types';
import { updateTradeNote, deleteTradeRecord, getSupabaseConfig, saveSupabaseConfig, testSupabaseConnection } from '../services/supabaseService';
import { playClickSound } from '../utils/soundEffects';
import { playNotificationAudio } from '../utils/audioSystem';

interface DedicatedHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: TradeRecord[];
  onRefreshHistory?: () => void;
  onEditTradeNote?: (trade: TradeRecord) => void;
}

export const DedicatedHistoryModal: React.FC<DedicatedHistoryModalProps> = ({
  isOpen,
  onClose,
  history,
  onRefreshHistory,
  onEditTradeNote,
}) => {
  if (!isOpen) return null;

  // Date Filter State
  const todayStr = new Date().toISOString().split('T')[0];
  const [dateFilterMode, setDateFilterMode] = useState<'all' | 'today' | 'yesterday' | 'custom'>('all');
  const [customDate, setCustomDate] = useState<string>(todayStr);
  const [selectedStrategyFilter, setSelectedStrategyFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Supabase Settings Drawer
  const [showSupabaseSettings, setShowSupabaseSettings] = useState<boolean>(false);
  const [supabaseUrlInput, setSupabaseUrlInput] = useState<string>(getSupabaseConfig().url);
  const [supabaseKeyInput, setSupabaseKeyInput] = useState<string>(getSupabaseConfig().anonKey);
  const [connectionStatusMsg, setConnectionStatusMsg] = useState<string>('');
  const [isTestingConn, setIsTestingConn] = useState<boolean>(false);

  // Note editing inline state
  const [editingTradeId, setEditingTradeId] = useState<string | null>(null);
  const [editNoteText, setEditNoteText] = useState<string>('');

  // Yesterday date string
  const yesterdayStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
  }, []);

  // Automatically refresh latest trades from cloud database when modal opens
  React.useEffect(() => {
    if (isOpen && onRefreshHistory) {
      onRefreshHistory();
    }
  }, [isOpen]);

  // Filtered trades calculation
  const filteredTrades = useMemo(() => {
    return history.filter((trade) => {
      const tradeDate = trade.formattedDate || new Date(trade.timestamp).toISOString().split('T')[0];

      // 1. Date filter
      if (dateFilterMode === 'today' && tradeDate !== todayStr) return false;
      if (dateFilterMode === 'yesterday' && tradeDate !== yesterdayStr) return false;
      if (dateFilterMode === 'custom' && tradeDate !== customDate) return false;

      // 2. Strategy filter
      if (selectedStrategyFilter !== 'ALL' && trade.strategy !== selectedStrategyFilter) {
        return false;
      }

      // 3. Search query (notes, trade #, or strategy)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchNote = (trade.note || '').toLowerCase().includes(q);
        const matchStrategy = (trade.strategy || '').toLowerCase().includes(q);
        const matchNum = String(trade.tradeNumber).includes(q);
        if (!matchNote && !matchStrategy && !matchNum) return false;
      }

      return true;
    });
  }, [history, dateFilterMode, todayStr, yesterdayStr, customDate, selectedStrategyFilter, searchQuery]);

  // Aggregate metrics for filtered view
  const summaryMetrics = useMemo(() => {
    const totalCount = filteredTrades.length;
    let netProfit = 0;
    let wins = 0;
    let losses = 0;
    let totalStakeVolume = 0;

    filteredTrades.forEach((t) => {
      netProfit += t.profitChange;
      totalStakeVolume += t.stake;
      if (t.result === 'WIN') wins++;
      else losses++;
    });

    const winRate = totalCount > 0 ? (wins / totalCount) * 100 : 0;
    return {
      totalCount,
      netProfit,
      wins,
      losses,
      winRate,
      totalStakeVolume,
    };
  }, [filteredTrades]);

  // Handle Note Save
  const handleSaveNoteInline = async (tradeId: string) => {
    playClickSound();
    await updateTradeNote(tradeId, editNoteText.trim());
    setEditingTradeId(null);
    if (onRefreshHistory) onRefreshHistory();
  };

  // Handle Trade Delete
  const handleDeleteTrade = async (tradeId: string) => {
    if (confirm('Delete this trade record from history?')) {
      playClickSound();
      await deleteTradeRecord(tradeId);
      if (onRefreshHistory) onRefreshHistory();
    }
  };

  // Test Supabase Connection
  const handleTestSupabase = async () => {
    setIsTestingConn(true);
    setConnectionStatusMsg('Connecting to Supabase...');
    const result = await testSupabaseConnection(supabaseUrlInput.trim(), supabaseKeyInput.trim());
    setIsTestingConn(false);
    setConnectionStatusMsg(result.message);
    if (result.success) {
      saveSupabaseConfig({
        url: supabaseUrlInput.trim(),
        anonKey: supabaseKeyInput.trim(),
        isConnected: true,
      });
      playNotificationAudio();
    }
  };

  // ==========================================
  // EXPORT TO CSV
  // ==========================================
  const handleExportCSV = () => {
    playClickSound();
    if (!filteredTrades.length) {
      alert('No trades available in the selected date range to export.');
      return;
    }

    const headers = ['Trade Number', 'Date', 'Time', 'Strategy', 'Mode', 'Stake ($)', 'Result', 'Profit/Loss ($)', 'Balance After ($)', 'Note'];
    const rows = filteredTrades.map((t) => [
      t.tradeNumber,
      t.formattedDate || new Date(t.timestamp).toISOString().split('T')[0],
      t.formattedTime || new Date(t.timestamp).toTimeString().split(' ')[0],
      `"${t.strategy || 'SAFE'}"`,
      t.mode,
      t.stake,
      t.result,
      t.profitChange.toFixed(2),
      t.balanceAfter.toFixed(2),
      `"${(t.note || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SH_TRADER_Report_${dateFilterMode}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ==========================================
  // EXPORT TO INSTITUTIONAL PDF
  // ==========================================
  const handleExportPDF = () => {
    playClickSound();
    if (!filteredTrades.length) {
      alert('No trades available in the selected date range to export.');
      return;
    }

    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

    // Dark terminal styling for PDF header
    doc.setFillColor(12, 10, 24);
    doc.rect(0, 0, 297, 210, 'F');

    // Header Title
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('SH TRADER — OFFICIAL AUDIT STATEMENT', 14, 18);

    doc.setFontSize(10);
    doc.setTextColor(168, 85, 247);
    doc.text('Advanced Staking & Recovery Terminal • Institutional Money Management', 14, 25);

    // Summary Statistics Box
    doc.setFillColor(20, 16, 38);
    doc.roundedRect(14, 30, 269, 20, 3, 3, 'F');

    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    doc.text(`Report Date: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 18, 37);
    doc.text(`Date Filter: ${dateFilterMode.toUpperCase()} (${dateFilterMode === 'custom' ? customDate : 'Filtered'})`, 18, 44);

    doc.setTextColor(255, 255, 255);
    doc.text(`Total Trades: ${summaryMetrics.totalCount}`, 110, 37);
    doc.text(`Volume: $${summaryMetrics.totalStakeVolume.toFixed(2)}`, 110, 44);

    const pColor = summaryMetrics.netProfit >= 0 ? [52, 211, 153] : [244, 63, 94];
    doc.setTextColor(pColor[0], pColor[1], pColor[2]);
    doc.setFont('helvetica', 'bold');
    doc.text(`Net PnL: ${summaryMetrics.netProfit >= 0 ? '+' : ''}$${summaryMetrics.netProfit.toFixed(2)}`, 190, 37);
    doc.text(`Win Rate: ${summaryMetrics.winRate.toFixed(1)}% (${summaryMetrics.wins}W / ${summaryMetrics.losses}L)`, 190, 44);

    // Generate table
    const tableData = filteredTrades.map((t) => [
      `#${t.tradeNumber}`,
      `${t.formattedDate}\n${t.formattedTime}`,
      t.strategy || 'SAFE',
      t.mode,
      `$${t.stake}`,
      t.result,
      `${t.profitChange >= 0 ? '+' : ''}$${t.profitChange.toFixed(2)}`,
      `$${t.balanceAfter.toFixed(2)}`,
      t.note || '—',
    ]);

    autoTable(doc, {
      startY: 55,
      head: [['#', 'Date & Time', 'Strategy', 'Mode', 'Stake', 'Result', 'Net PnL', 'Balance', 'Journal Note']],
      body: tableData,
      theme: 'grid',
      styles: {
        fontSize: 8,
        textColor: [241, 245, 249],
        fillColor: [16, 12, 30],
        lineColor: [45, 35, 75],
        lineWidth: 0.1,
      },
      headStyles: {
        fillColor: [35, 25, 65],
        textColor: [168, 85, 247],
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [22, 17, 42],
      },
      columnStyles: {
        5: { fontStyle: 'bold' },
        6: { fontStyle: 'bold' },
      },
      didParseCell: (data) => {
        if (data.column.index === 5) {
          if (data.cell.raw === 'WIN') {
            data.cell.styles.textColor = [52, 211, 153];
          } else if (data.cell.raw === 'LOSS') {
            data.cell.styles.textColor = [244, 63, 94];
          }
        }
      },
    });

    // Save PDF
    doc.save(`SH_TRADER_Statement_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-xl animate-fadeIn overflow-hidden">
      
      {/* Modal Container */}
      <div className="relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-3xl bg-[#090714]/95 border border-purple-500/30 shadow-[0_25px_80px_rgba(0,0,0,0.9)] backdrop-blur-2xl overflow-hidden">
        
        {/* Colorful Official 3D Metallic Emblem Watermark Background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] sm:w-[620px] sm:h-[620px] opacity-20 pointer-events-none z-0 flex items-center justify-center select-none">
          <img 
            src="/sh_trader_logo.jpg" 
            alt="SH TRADER Watermark" 
            className="w-full h-full object-contain filter drop-shadow-[0_0_80px_rgba(168,85,247,0.5)]"
          />
        </div>

        {/* Top Header Bar */}
        <div className="relative z-10 flex items-center justify-between p-4 sm:p-5 border-b border-white/10 bg-[#0d091e]/80">
          
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl blur-sm opacity-80"></div>
              <div className="relative w-10 h-10 rounded-xl bg-black border border-purple-500/50 flex items-center justify-center overflow-hidden shadow-glow-violet">
                <img 
                  src="/sh_trader_logo.jpg" 
                  alt="SH TRADER" 
                  className="w-full h-full object-cover scale-105" 
                />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-display font-extrabold text-lg text-white">
                  Trade History & Audit Ledger
                </h3>
                <span className="px-2 py-0.2 rounded-full text-[9px] font-mono font-bold bg-purple-500/20 border border-purple-500/30 text-purple-300">
                  SH TRADER PRO
                </span>
              </div>
              <p className="text-xs font-mono text-slate-400">
                Multi-strategy execution logs with cloud persistence & statement exports.
              </p>
            </div>
          </div>

          {/* Action buttons (Supabase, Export, Close) */}
          <div className="flex items-center space-x-2 font-mono text-xs">
            
            {/* Supabase Connection Button */}
            <button
              onClick={() => setShowSupabaseSettings(!showSupabaseSettings)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-dark-900 border border-purple-500/30 hover:border-purple-400 text-purple-300 hover:text-white transition-all shadow-sm"
              title="Configure Supabase Cloud Database"
            >
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Supabase Cloud</span>
            </button>

            {/* Export CSV Button */}
            <button
              onClick={handleExportCSV}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-dark-900 border border-emerald-500/30 hover:border-emerald-400 text-emerald-400 hover:text-white transition-all shadow-sm"
              title="Export Filtered Trades as CSV"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">CSV</span>
            </button>

            {/* Export PDF Button */}
            <button
              onClick={handleExportPDF}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white border border-purple-400/40 transition-all shadow-glow-violet"
              title="Generate PDF Statement"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">PDF Statement</span>
            </button>

            {/* Dismiss X */}
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors ml-2"
            >
              <X className="w-5 h-5" />
            </button>

          </div>

        </div>

        {/* Collapsible Supabase Configuration Drawer */}
        {showSupabaseSettings && (
          <div className="relative z-10 p-4 bg-[#110d24] border-b border-purple-500/20 font-mono text-xs animate-fadeIn">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="w-full sm:w-auto flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Supabase Project URL (e.g. https://xyz.supabase.co)"
                  value={supabaseUrlInput}
                  onChange={(e) => setSupabaseUrlInput(e.target.value)}
                  className="bg-black/50 px-3 py-2 rounded-xl border border-slate-700 text-white placeholder-slate-500 text-xs outline-none focus:border-purple-400"
                />
                <input
                  type="password"
                  placeholder="Supabase Anon Public API Key"
                  value={supabaseKeyInput}
                  onChange={(e) => setSupabaseKeyInput(e.target.value)}
                  className="bg-black/50 px-3 py-2 rounded-xl border border-slate-700 text-white placeholder-slate-500 text-xs outline-none focus:border-purple-400"
                />
              </div>

              <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                <button
                  onClick={handleTestSupabase}
                  disabled={isTestingConn}
                  className="py-2 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all active:scale-95 disabled:opacity-50"
                >
                  {isTestingConn ? 'Connecting...' : 'Connect & Sync'}
                </button>
              </div>
            </div>
            {connectionStatusMsg && (
              <p className="text-[11px] text-purple-300 mt-2 font-mono">
                {connectionStatusMsg}
              </p>
            )}
          </div>
        )}

        {/* Filter Controls Bar (Date Selection & Search) */}
        <div className="relative z-10 p-4 border-b border-white/5 bg-[#0b0818]/90 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
          
          {/* Date Picker Mode Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-400 text-[11px] flex items-center space-x-1 mr-1">
              <Calendar className="w-3.5 h-3.5 text-purple-400" />
              <span>Date Filter:</span>
            </span>

            <button
              onClick={() => { playClickSound(); setDateFilterMode('all'); }}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                dateFilterMode === 'all' 
                  ? 'bg-purple-600 text-white shadow-glow-violet border border-purple-400/50' 
                  : 'bg-dark-900 text-slate-400 hover:text-white border border-white/5'
              }`}
            >
              All Time
            </button>

            <button
              onClick={() => { playClickSound(); setDateFilterMode('today'); }}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                dateFilterMode === 'today' 
                  ? 'bg-emerald-600 text-white shadow-glow-emerald border border-emerald-400/50' 
                  : 'bg-dark-900 text-slate-400 hover:text-white border border-white/5'
              }`}
            >
              Today
            </button>

            <button
              onClick={() => { playClickSound(); setDateFilterMode('yesterday'); }}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                dateFilterMode === 'yesterday' 
                  ? 'bg-blue-600 text-white shadow-glow-blue border border-blue-400/50' 
                  : 'bg-dark-900 text-slate-400 hover:text-white border border-white/5'
              }`}
            >
              Yesterday
            </button>

            {/* Custom Date Picker Input */}
            <div className="flex items-center space-x-1 bg-dark-900 px-2 py-0.5 rounded-xl border border-white/10">
              <input
                type="date"
                value={customDate}
                onChange={(e) => {
                  setCustomDate(e.target.value);
                  setDateFilterMode('custom');
                }}
                className={`bg-transparent text-xs font-mono text-slate-300 outline-none cursor-pointer ${
                  dateFilterMode === 'custom' ? 'text-purple-300 font-bold' : ''
                }`}
              />
            </div>
          </div>

          {/* Strategy & Search Filters */}
          <div className="flex items-center space-x-2">
            
            {/* Strategy Dropdown */}
            <select
              value={selectedStrategyFilter}
              onChange={(e) => setSelectedStrategyFilter(e.target.value)}
              className="bg-dark-900 border border-white/10 text-slate-300 text-xs px-2.5 py-1 rounded-xl outline-none focus:border-purple-400 cursor-pointer"
            >
              <option value="ALL">All Strategies</option>
              {TRADING_STRATEGIES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3 h-3 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search notes or #..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-dark-900 pl-7 pr-3 py-1 rounded-xl border border-white/10 text-xs text-white placeholder-slate-500 outline-none focus:border-purple-400 w-36 sm:w-44"
              />
            </div>

          </div>

        </div>

        {/* Summary Metric Ribbon */}
        <div className="relative z-10 px-4 py-2.5 bg-[#090714] border-b border-white/5 grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
          <div className="p-2 rounded-xl bg-dark-950/70 border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase">Filtered Trades:</span>
            <div className="text-sm font-bold text-white mt-0.5">
              {summaryMetrics.totalCount} Trades
            </div>
          </div>

          <div className="p-2 rounded-xl bg-dark-950/70 border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase">Net PnL:</span>
            <div className={`text-sm font-bold ${summaryMetrics.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'} mt-0.5`}>
              {summaryMetrics.netProfit >= 0 ? '+' : ''}${summaryMetrics.netProfit.toFixed(2)}
            </div>
          </div>

          <div className="p-2 rounded-xl bg-dark-950/70 border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase">Win Rate:</span>
            <div className="text-sm font-bold text-emerald-400 mt-0.5">
              {summaryMetrics.winRate.toFixed(1)}% ({summaryMetrics.wins}W • {summaryMetrics.losses}L)
            </div>
          </div>

          <div className="p-2 rounded-xl bg-dark-950/70 border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase">Total Volume:</span>
            <div className="text-sm font-bold text-purple-300 mt-0.5">
              ${summaryMetrics.totalStakeVolume.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Scrollable Trades Table */}
        <div className="relative z-10 flex-1 overflow-y-auto p-4 scrollbar-thin">
          {filteredTrades.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400 font-mono">
              <Calendar className="w-10 h-10 text-purple-400/50 mb-3" />
              <p className="text-sm font-semibold text-slate-300">No trade records found for this date selection.</p>
              <p className="text-xs text-slate-500 mt-1">Try selecting "All Time" or execute new trades in the terminal.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs divide-y divide-slate-800">
                <thead>
                  <tr className="text-slate-400 uppercase text-[10px] bg-dark-950/60">
                    <th className="py-2.5 px-3">Trade #</th>
                    <th className="py-2.5 px-3">Timestamp</th>
                    <th className="py-2.5 px-3">Strategy</th>
                    <th className="py-2.5 px-3">Stake</th>
                    <th className="py-2.5 px-3">Result</th>
                    <th className="py-2.5 px-3">Net PnL</th>
                    <th className="py-2.5 px-3">Balance</th>
                    <th className="py-2.5 px-3">Journal Note</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredTrades.map((trade) => {
                    const isWin = trade.result === 'WIN';
                    const isEditing = editingTradeId === trade.id;

                    return (
                      <tr 
                        key={trade.id}
                        className="hover:bg-purple-500/5 transition-colors duration-150"
                      >
                        <td className="py-2 px-3 font-bold text-white">
                          #{trade.tradeNumber}
                        </td>
                        <td className="py-2 px-3 text-slate-400 text-[11px] whitespace-nowrap">
                          <div>{trade.formattedDate}</div>
                          <div className="text-[10px] text-slate-500">{trade.formattedTime}</div>
                        </td>
                        <td className="py-2 px-3">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-500/15 border border-purple-500/30 text-purple-300 whitespace-nowrap">
                            {trade.strategy || 'SAFE'}
                          </span>
                        </td>
                        <td className="py-2 px-3 font-bold text-slate-200">
                          ${trade.stake}
                        </td>
                        <td className="py-2 px-3">
                          <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                            isWin 
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}>
                            {trade.result}
                          </span>
                        </td>
                        <td className={`py-2 px-3 font-bold ${isWin ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {trade.profitChange >= 0 ? '+' : ''}${trade.profitChange.toFixed(2)}
                        </td>
                        <td className="py-2 px-3 font-bold text-slate-300">
                          ${trade.balanceAfter.toFixed(2)}
                        </td>
                        <td className="py-2 px-3 text-slate-300 max-w-[220px]">
                          {isEditing ? (
                            <div className="flex items-center space-x-1">
                              <input
                                type="text"
                                value={editNoteText}
                                onChange={(e) => setEditNoteText(e.target.value)}
                                className="bg-black/60 px-2 py-1 rounded text-[11px] text-white border border-purple-400 outline-none w-full"
                                autoFocus
                              />
                              <button
                                onClick={() => handleSaveNoteInline(trade.id)}
                                className="p-1 rounded bg-emerald-600 text-white hover:bg-emerald-500"
                                title="Save"
                              >
                                ✓
                              </button>
                              <button
                                onClick={() => setEditingTradeId(null)}
                                className="p-1 rounded bg-slate-700 text-slate-300 hover:text-white"
                                title="Cancel"
                              >
                                ✕
                              </button>
                            </div>
                          ) : (
                            <div 
                              onClick={() => {
                                setEditingTradeId(trade.id);
                                setEditNoteText(trade.note || '');
                              }}
                              className="cursor-pointer group flex items-center space-x-1 hover:text-purple-300"
                              title="Click to edit note"
                            >
                              <span className="truncate">{trade.note || <span className="text-slate-600 italic">+ Add note</span>}</span>
                              <Edit3 className="w-3 h-3 text-slate-600 group-hover:text-purple-400 shrink-0 ml-1" />
                            </div>
                          )}
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            onClick={() => handleDeleteTrade(trade.id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            title="Delete Trade Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer info bar */}
        <div className="relative z-10 px-4 py-3 bg-[#0a0716] border-t border-white/10 flex items-center justify-between font-mono text-[11px] text-slate-400">
          <span>Powered by SH TRADER • Dual Cloud (Supabase) & Local Storage</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-dark-900 border border-white/10 hover:border-purple-400 text-slate-300 hover:text-white transition-all"
          >
            Close Ledger
          </button>
        </div>

      </div>

    </div>
  );
};
