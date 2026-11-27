import React, { useState } from 'react';
import { FileText, Check, X, Clock, Tag, Zap, Sparkles } from 'lucide-react';
import { TradeRecord } from '../types';
import { playClickSound } from '../utils/soundEffects';

interface TradeNoteModalProps {
  isOpen: boolean;
  trade: TradeRecord | null;
  onSaveNote: (tradeId: string, note: string) => void;
  onClose: () => void;
}

const QUICK_TAGS = [
  'EUR/USD',
  'GBP/USD',
  'USD/JPY',
  'Trend Continuation',
  'Breakout',
  'Support & Resistance',
  'Reversal Pinbar',
  '1m OTC Candlestick',
  'Volume Surge',
  'Felt Disciplined'
];

export const TradeNoteModal: React.FC<TradeNoteModalProps> = ({
  isOpen,
  trade,
  onSaveNote,
  onClose,
}) => {
  if (!isOpen || !trade) return null;

  const [noteText, setNoteText] = useState(trade.note || '');

  const handleAddTag = (tag: string) => {
    playClickSound();
    setNoteText((prev) => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed} • ${tag}` : tag;
    });
  };

  const handleSave = () => {
    playClickSound();
    onSaveNote(trade.id, noteText.trim());
    onClose();
  };

  const isWin = trade.result === 'WIN';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md rounded-3xl p-6 bg-[#0c0a18]/95 border border-purple-500/30 shadow-[0_20px_60px_rgba(0,0,0,0.85)] text-left backdrop-blur-2xl">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Trade Outcome Badge & Header */}
        <div className="flex items-center space-x-3 mb-4">
          <div className={`p-2.5 rounded-2xl border ${
            isWin 
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 shadow-glow-emerald' 
              : 'bg-rose-500/15 border-rose-500/30 text-rose-400 shadow-glow-crimson'
          }`}>
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-display font-extrabold text-white text-base">
                Trade #{trade.tradeNumber} Journal Note
              </span>
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                isWin ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
              }`}>
                {isWin ? `WIN +$${trade.profitChange.toFixed(2)}` : `LOSS -$${trade.stake.toFixed(2)}`}
              </span>
            </div>
            <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-400 mt-0.5">
              <span className="flex items-center space-x-1">
                <Clock className="w-3 h-3 text-purple-400" />
                <span>{trade.formattedDate} {trade.formattedTime}</span>
              </span>
              <span>•</span>
              <span className="text-purple-300 font-semibold">{trade.strategy || 'SAFE'}</span>
            </div>
          </div>
        </div>

        {/* Quick Tag Pills */}
        <div className="mb-3">
          <label className="flex items-center space-x-1 text-[11px] font-mono text-slate-400 mb-1.5">
            <Tag className="w-3 h-3 text-purple-400" />
            <span>Quick Trading Tags:</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handleAddTag(tag)}
                className="px-2 py-0.5 rounded-lg text-[10px] font-mono bg-dark-900 border border-purple-500/20 hover:border-purple-400 text-slate-300 hover:text-white transition-all active:scale-95"
              >
                + {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Text Area */}
        <div className="mb-4">
          <label className="block text-[11px] font-mono text-slate-300 mb-1">
            Trade Note / Execution Rationale:
          </label>
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="E.g. Strong rejection at resistance level, payout 85%, followed strategy rule..."
            rows={3}
            autoFocus
            className="w-full bg-[#110e1c] p-3 rounded-xl border border-slate-700/80 focus:border-purple-400 font-mono text-xs text-white placeholder-slate-500 outline-none transition-all resize-none shadow-inner"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2 pt-1 font-mono">
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 py-2.5 px-4 rounded-xl font-display font-bold text-xs bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-white shadow-glow-emerald border border-emerald-300/40 transition-all active:scale-95 flex items-center justify-center space-x-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save Trade Note</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-4 rounded-xl font-bold text-xs bg-dark-900 hover:bg-dark-850 text-slate-400 hover:text-white border border-white/10 transition-all active:scale-95"
          >
            Skip
          </button>
        </div>

      </div>
    </div>
  );
};
