import React, { useState } from 'react';
import { 
  X, 
  History, 
  Download, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  FileSpreadsheet 
} from 'lucide-react';
import { TradeRecord } from '../types';
import { playClickSound, playUndoSound } from '../utils/soundEffects';

interface TradeHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: TradeRecord[];
  onUndoLastTrade: () => void;
  wins: number;
  losses: number;
  profit: number;
  targetDollar: number;
  stopLossAmount: number;
}

export const TradeHistoryModal: React.FC<TradeHistoryModalProps> = ({
  isOpen,
  onClose,
  history,
  onUndoLastTrade,
  wins,
  losses,
  profit,
  targetDollar,
  stopLossAmount,
}) => {
  if (!isOpen) return null;

  const [filter, setFilter] = useState<'ALL' | 'WIN' | 'LOSS'>('ALL');

  const filteredHistory = history.filter((t) => {
    if (filter === 'ALL') return true;
    return t.result === filter;
  });

  const exportCSV = () => {
    playClickSound();
    if (!history.length) return;
    const headers = ['Trade #', 'Stake', 'Result', 'Net PnL', 'Balance After', 'Mode', 'Time'];
    const rows = history.map((t) => [
      t.tradeNumber,
      t.stake,
      t.result,
      t.profitChange.toFixed(2),
      t.balanceAfter.toFixed(2),
      t.mode,
      new Date(t.timestamp).toLocaleTimeString(),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sh_trader_history_${Date.now()}.csv`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl bg-dark-900 border border-purple-500/30 shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-dark-950/60">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-white">
                📜 Trade History
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                {history.length} trades executed in this session
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={exportCSV}
              disabled={!history.length}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-dark-850 hover:bg-dark-800 border border-white/10 text-xs font-mono text-purple-300 disabled:opacity-40 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
            <button
              onClick={() => {
                playClickSound();
                onClose();
              }}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Bar & Summary */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/5 bg-dark-950/30 font-mono text-xs">
          <div className="flex items-center space-x-1">
            {(['ALL', 'WIN', 'LOSS'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setFilter(mode)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  filter === mode
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="text-slate-400 text-[11px] flex items-center space-x-3">
            <span className="text-emerald-400 font-bold">Wins: {wins}</span>
            <span className="text-crimson-bright font-bold">Losses: {losses}</span>
            <span>Profit: <strong className={profit >= 0 ? 'text-emerald-400' : 'text-crimson-bright'}>${profit.toFixed(2)}</strong></span>
          </div>
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {!history.length ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-500 font-mono text-xs">
              <FileSpreadsheet className="w-8 h-8 mb-2 text-slate-600" />
              <span>No trade history recorded yet.</span>
            </div>
          ) : (
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 text-[11px] uppercase">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Result</th>
                  <th className="py-2.5 px-3">Stake</th>
                  <th className="py-2.5 px-3">P&L</th>
                  <th className="py-2.5 px-3">Balance</th>
                  <th className="py-2.5 px-3">Time</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredHistory.map((t, index) => {
                  const isLatest = index === 0;
                  return (
                    <tr key={t.id} className="hover:bg-white/[0.02]">
                      <td className="py-2.5 px-3 text-slate-400">#{t.tradeNumber}</td>
                      <td className="py-2.5 px-3">
                        {t.result === 'WIN' ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-bold text-[10px]">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>WIN</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 font-bold text-[10px]">
                            <XCircle className="w-3 h-3" />
                            <span>LOSS</span>
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-white">${t.stake}</td>
                      <td className={`py-2.5 px-3 font-bold ${t.profitChange >= 0 ? 'text-emerald-400' : 'text-crimson-bright'}`}>
                        {t.profitChange >= 0 ? '+' : ''}${t.profitChange.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">${t.balanceAfter.toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-slate-400">
                        {new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {isLatest && (
                          <button
                            onClick={() => {
                              playUndoSound();
                              onUndoLastTrade();
                            }}
                            className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold hover:bg-amber-500/25"
                          >
                            Undo
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 bg-dark-950/60 flex items-center justify-between text-xs font-mono text-slate-400">
          <span>Target: ${targetDollar.toFixed(2)} {stopLossAmount > 0 && `| Stop Loss: $${stopLossAmount.toFixed(2)}`}</span>
          <button
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
