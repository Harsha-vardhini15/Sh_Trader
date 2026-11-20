import React, { useState } from 'react';
import { 
  History, 
  RotateCcw, 
  Download, 
  ArrowUpRight, 
  ArrowDownRight, 
  CheckCircle2, 
  XCircle,
  FileSpreadsheet,
  Clock,
  Search,
  Filter
} from 'lucide-react';
import { SessionState, TradeRecord } from '../types';
import { playClickSound, playUndoSound } from '../utils/soundEffects';

interface TradeHistoryTableProps {
  sessionState: SessionState;
  onUndoLastTrade: () => void;
}

export const TradeHistoryTable: React.FC<TradeHistoryTableProps> = ({
  sessionState,
  onUndoLastTrade,
}) => {
  const { history } = sessionState;
  const [filterResult, setFilterResult] = useState<'ALL' | 'WIN' | 'LOSS'>('ALL');

  const filteredHistory = history.filter((trade) => {
    if (filterResult === 'ALL') return true;
    return trade.result === filterResult;
  });

  const exportToCSV = () => {
    playClickSound();
    if (history.length === 0) return;

    const headers = [
      'Trade #',
      'Stake ($)',
      'Result',
      'Profit Change ($)',
      'Cumulative Profit ($)',
      'Balance After ($)',
      'Mode',
      'Timestamp',
    ];

    const rows = history.map((t) => [
      t.tradeNumber,
      t.stake,
      t.result,
      t.profitChange.toFixed(2),
      t.profitAfter.toFixed(2),
      t.balanceAfter.toFixed(2),
      t.mode,
      new Date(t.timestamp).toISOString(),
    ]);

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `sh_trader_session_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="glass-panel p-6 rounded-3xl border border-purple-500/20 mb-8">
      {/* Table Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 mb-5 border-b border-white/5">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-slate-100 tracking-wide">
              EXECUTION AUDIT LOG
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Complete chronological register of session trades
            </p>
          </div>
        </div>

        {/* Filter and Export tools */}
        <div className="flex items-center space-x-2">
          {/* WIN / LOSS Filter */}
          <div className="flex items-center p-0.5 rounded-lg bg-dark-900 border border-white/10 text-xs font-mono">
            {(['ALL', 'WIN', 'LOSS'] as const).map((opt) => (
              <button
                key={opt}
                onClick={() => {
                  playClickSound();
                  setFilterResult(opt);
                }}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  filterResult === opt
                    ? 'bg-purple-600 text-white font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          {/* Export CSV button */}
          <button
            onClick={exportToCSV}
            disabled={history.length === 0}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-dark-900 hover:bg-dark-850 border border-white/10 text-slate-300 hover:text-white text-xs font-mono transition-all disabled:opacity-40"
            title="Download Session CSV"
          >
            <Download className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </div>

      {/* Table content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-white/10 text-slate-400 text-[11px] uppercase tracking-wider">
              <th className="py-3 px-4">Trade #</th>
              <th className="py-3 px-4">Stake</th>
              <th className="py-3 px-4">Result</th>
              <th className="py-3 px-4">Net P&L</th>
              <th className="py-3 px-4">Balance After</th>
              <th className="py-3 px-4">Mode</th>
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredHistory.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-500 font-sans">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <FileSpreadsheet className="w-8 h-8 text-slate-600" />
                    <span>No trades recorded in this session yet.</span>
                    <span className="text-xs text-slate-600">
                      Execute trades via the cockpit to generate history.
                    </span>
                  </div>
                </td>
              </tr>
            ) : (
              filteredHistory.map((trade, idx) => {
                const isLatest = idx === 0 && filterResult === 'ALL';
                return (
                  <tr 
                    key={trade.id} 
                    className={`transition-colors hover:bg-white/[0.02] ${
                      trade.result === 'WIN' ? 'hover:bg-emerald-500/[0.02]' : 'hover:bg-rose-500/[0.02]'
                    }`}
                  >
                    {/* Trade Number */}
                    <td className="py-3 px-4 text-slate-300 font-bold">
                      #{trade.tradeNumber}
                    </td>

                    {/* Stake */}
                    <td className="py-3 px-4 text-slate-100 font-semibold">
                      ${trade.stake}
                    </td>

                    {/* Result Badge */}
                    <td className="py-3 px-4">
                      {trade.result === 'WIN' ? (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold text-[10px]">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>WIN</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 font-bold text-[10px]">
                          <XCircle className="w-3 h-3" />
                          <span>LOSS</span>
                        </span>
                      )}
                    </td>

                    {/* Net P&L Change */}
                    <td className={`py-3 px-4 font-bold ${
                      trade.profitChange >= 0 ? 'text-emerald-400' : 'text-crimson-bright'
                    }`}>
                      {trade.profitChange >= 0 ? '+' : ''}${trade.profitChange.toFixed(2)}
                    </td>

                    {/* Balance After */}
                    <td className="py-3 px-4 text-slate-200">
                      ${trade.balanceAfter.toFixed(2)}
                    </td>

                    {/* Mode */}
                    <td className="py-3 px-4">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-dark-900 border border-white/10 text-purple-300">
                        {trade.mode}
                      </span>
                    </td>

                    {/* Timestamp */}
                    <td className="py-3 px-4 text-slate-400">
                      {new Date(trade.timestamp).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit', 
                        second: '2-digit' 
                      })}
                    </td>

                    {/* Undo Latest */}
                    <td className="py-3 px-4 text-right">
                      {isLatest && (
                        <button
                          onClick={() => {
                            playUndoSound();
                            onUndoLastTrade();
                          }}
                          className="px-2 py-1 rounded bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[10px] font-bold transition-all"
                          title="Undo this trade"
                        >
                          Undo
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
