import React from 'react';
import { 
  BookOpen, 
  X, 
  ShieldCheck, 
  HelpCircle, 
  Check, 
  AlertTriangle,
  Code
} from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';

interface FormulaGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  payout: number;
}

export const FormulaGuideModal: React.FC<FormulaGuideModalProps> = ({
  isOpen,
  onClose,
  payout,
}) => {
  if (!isOpen) return null;

  const breakEvenRate = ((1 / (payout || 1.85)) * 100).toFixed(2);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 sm:p-8 bg-dark-900 border border-purple-500/30 shadow-2xl">
        
        {/* Close Button */}
        <button
          onClick={() => {
            playClickSound();
            onClose();
          }}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-white/10">
          <div className="p-2.5 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display font-bold text-xl text-slate-100">
              SH TRADER MATHEMATICAL ARCHITECTURE
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Transparent Formula Specifications & Risk Protocols
            </p>
          </div>
        </div>

        {/* Content sections */}
        <div className="space-y-6 text-xs text-slate-300 font-sans">
          
          {/* Break-even & Transparency Notice */}
          <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-500/30 font-mono">
            <div className="flex items-center space-x-2 text-purple-300 font-bold mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>STATISTICAL BREAK-EVEN WIN RATE</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              At a broker payout ratio of <span className="text-white font-bold">{payout}x</span>, the exact mathematical break-even threshold is <span className="text-emerald-400 font-bold">{breakEvenRate}%</span> (Formula: <code className="bg-black/40 px-1 py-0.5 rounded text-purple-300">1 / payout</code>).
            </p>
            <p className="text-[11px] text-slate-400 mt-2">
              Disclaimer: This terminal is a deterministic staking and risk calculator designed for disciplined bankroll management. It does not promise or guarantee profit.
            </p>
          </div>

          {/* 1. Basic Profit Calculations */}
          <div>
            <h4 className="font-mono font-bold text-sm text-purple-300 mb-2 flex items-center space-x-2">
              <span>1. Basic Trade Return Calculations</span>
            </h4>
            <div className="bg-dark-950/80 p-3.5 rounded-xl border border-white/5 font-mono text-[11px] space-y-1.5 text-slate-300">
              <div><span className="text-emerald-400 font-bold">Winning Trade:</span> <code className="text-white">profit += stake × (payout − 1)</code></div>
              <div><span className="text-crimson-bright font-bold">Losing Trade:</span> <code className="text-white">profit −= stake</code></div>
              <div className="text-slate-500 pt-1 border-t border-white/5">
                Note: Preserves exact distinction between gross return (<code className="text-slate-400">stake × payout</code>) and net profit (<code className="text-slate-400">stake × (payout − 1)</code>).
              </div>
            </div>
          </div>

          {/* 2. SAFE and RUSH Mode Engine */}
          <div>
            <h4 className="font-mono font-bold text-sm text-purple-300 mb-2">
              2. SAFE & RUSH Modes — Algorithmic Sizing
            </h4>
            <div className="bg-dark-950/80 p-3.5 rounded-xl border border-white/5 font-mono text-[11px] space-y-1.5 text-slate-300">
              <div><code className="text-purple-300">remainingProfit = target − profit</code></div>
              <div><code className="text-purple-300">remainingWins = Math.max(1, reqWins − wins)</code></div>
              <div><code className="text-purple-300">base = remainingProfit / (remainingWins × (payout − 1))</code></div>
              <div><code className="text-yellow-300">if (losses &gt; 0) base *= (1 + (losses × 0.30))</code> <span className="text-slate-500">// 30% recovery surcharge</span></div>
              <div><code className="text-emerald-400">SAFE Mode: base *= 0.70</code> <span className="text-slate-500">// 30% safety reduction</span></div>
              <div><code className="text-crimson-bright">RUSH Mode: base *= 1.50</code> <span className="text-slate-500">// 150% aggressive scaling</span></div>
              <div><code className="text-white">stake = Math.min(Math.max(1, Math.ceil(base)), currentBalance)</code></div>
            </div>
          </div>

          {/* 3. TARGET WIN1 Mode Engine */}
          <div>
            <h4 className="font-mono font-bold text-sm text-purple-300 mb-2">
              3. TARGET WIN1 Mode — Deficit Recovery Algorithm
            </h4>
            <div className="bg-dark-950/80 p-3.5 rounded-xl border border-white/5 font-mono text-[11px] space-y-1.5 text-slate-300">
              <div><code className="text-purple-300">remainingWins = Math.max(1, reqWins − wins)</code></div>
              <div><code className="text-purple-300">perWin = (target − profit) / remainingWins</code></div>
              <div><code className="text-purple-300">totalNeeded = perWin</code></div>
              <div><code className="text-orange-400">if (profit &lt; 0) totalNeeded += Math.abs(profit)</code> <span className="text-slate-500">// Preserved double-counting recovery</span></div>
              <div><code className="text-white">stake = Math.ceil(totalNeeded / (payout − 1))</code></div>
              <div><code className="text-white">stake = Math.min(Math.max(1, stake), currentBalance)</code></div>
            </div>
          </div>

          {/* 4. Session Termination Criteria */}
          <div>
            <h4 className="font-mono font-bold text-sm text-purple-300 mb-2">
              4. Session Termination Protocols
            </h4>
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="p-2.5 rounded-lg bg-dark-950/80 border border-white/5">
                <span className="text-emerald-400 font-bold block">TARGET ACHIEVED</span>
                <span className="text-slate-400">When profit ≥ targetProfit</span>
              </div>
              <div className="p-2.5 rounded-lg bg-dark-950/80 border border-white/5">
                <span className="text-purple-400 font-bold block">REQUIRED WINS</span>
                <span className="text-slate-400">When wins ≥ reqWins</span>
              </div>
              <div className="p-2.5 rounded-lg bg-dark-950/80 border border-white/5">
                <span className="text-crimson-bright font-bold block">STOP LOSS REACHED</span>
                <span className="text-slate-400">When profit ≤ −stopLoss or equity &lt; $1</span>
              </div>
              <div className="p-2.5 rounded-lg bg-dark-950/80 border border-white/5">
                <span className="text-cyan-400 font-bold block">TRADE LIMIT REACHED</span>
                <span className="text-slate-400">When totalTradesUsed ≥ maxTrades</span>
              </div>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="mt-6 pt-4 border-t border-white/10 flex justify-end">
          <button
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="py-2.5 px-6 rounded-xl font-mono text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white transition-all shadow-glow-violet"
          >
            Acknowledge & Close
          </button>
        </div>

      </div>
    </div>
  );
};
