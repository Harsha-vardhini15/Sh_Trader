import React, { useState, useEffect } from 'react';
import { 
  Check, 
  X, 
  RotateCcw, 
  ArrowUpRight, 
  ArrowDownRight, 
  Edit3, 
  Zap,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { SessionState, TradeResult } from '../types';
import { 
  playWinSound, 
  playLossSound, 
  playUndoSound, 
  playClickSound 
} from '../utils/soundEffects';

interface TradeExecutionPanelProps {
  sessionState: SessionState;
  onExecuteTrade: (result: TradeResult, customStake?: number) => void;
  onUndoTrade: () => void;
  onSetManualStake: (stake: number | null) => void;
}

export const TradeExecutionPanel: React.FC<TradeExecutionPanelProps> = ({
  sessionState,
  onExecuteTrade,
  onUndoTrade,
  onSetManualStake,
}) => {
  const { 
    config, 
    currentBalance, 
    recommendedStake, 
    manualStake, 
    sessionStatus, 
    history,
    wins,
    profit
  } = sessionState;

  const [inputVal, setInputVal] = useState<string>(
    manualStake !== null ? String(manualStake) : String(recommendedStake)
  );
  const [winAnim, setWinAnim] = useState(false);
  const [lossAnim, setLossAnim] = useState(false);

  useEffect(() => {
    if (manualStake === null) {
      setInputVal(String(recommendedStake));
    } else {
      setInputVal(String(manualStake));
    }
  }, [recommendedStake, manualStake]);

  const isSessionOver = sessionStatus !== 'ACTIVE';
  const effectiveStake = manualStake !== null ? manualStake : recommendedStake;
  const boundedStake = Math.min(effectiveStake, Math.floor(currentBalance));
  
  const potentialNetProfit = boundedStake * (config.payout - 1);
  const potentialLoss = boundedStake;
  const riskExposure = currentBalance > 0 ? (boundedStake / currentBalance) * 100 : 0;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setInputVal(raw);
    const parsed = parseInt(raw, 10);
    if (!isNaN(parsed) && parsed > 0) {
      onSetManualStake(parsed);
    } else if (raw === '') {
      onSetManualStake(null);
    }
  };

  const resetToRecommended = () => {
    playClickSound();
    onSetManualStake(null);
    setInputVal(String(recommendedStake));
  };

  const handleWin = () => {
    if (isSessionOver || boundedStake <= 0) return;
    playWinSound();
    setWinAnim(true);
    setTimeout(() => setWinAnim(false), 600);

    try {
      confetti({
        particleCount: 30,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#10b981', '#34d399', '#a855f7'],
        disableForReducedMotion: true,
      });
    } catch {
      // Ignore
    }

    onExecuteTrade('WIN', boundedStake);
  };

  const handleLoss = () => {
    if (isSessionOver || boundedStake <= 0) return;
    playLossSound();
    setLossAnim(true);
    setTimeout(() => setLossAnim(false), 600);

    onExecuteTrade('LOSS', boundedStake);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    playUndoSound();
    onUndoTrade();
  };

  return (
    <div className="px-4 py-3">
      <div className="glass-panel-elevated p-4 sm:p-5 rounded-3xl border border-purple-500/25 relative overflow-hidden">
        
        {/* Header bar with status */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
          <div className="flex items-center space-x-1.5">
            <div className="p-1 rounded-md bg-purple-500/15 text-purple-400">
              <Zap className="w-3.5 h-3.5" />
            </div>
            <span className="font-display font-bold text-sm text-slate-100 tracking-wide">
              EXECUTION COCKPIT
            </span>
          </div>

          <div>
            {sessionStatus === 'ACTIVE' ? (
              <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                <span>ACTIVE</span>
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-purple-500/20 text-purple-200 border border-purple-500/30">
                {sessionStatus.replace(/_/g, ' ')}
              </span>
            )}
          </div>
        </div>

        {/* Next Stake Input Box */}
        <div className="bg-dark-900/90 p-3.5 rounded-2xl border border-purple-500/20 mb-3">
          <div className="flex items-center justify-between mb-1.5 text-[10px] font-mono text-slate-300">
            <span className="flex items-center space-x-1">
              <Edit3 className="w-3 h-3 text-purple-400" />
              <span>Recommended Stake</span>
            </span>
            {manualStake !== null && (
              <button
                onClick={resetToRecommended}
                className="text-purple-400 hover:text-purple-300 underline underline-offset-2 flex items-center space-x-0.5"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                <span>Reset (${recommendedStake})</span>
              </button>
            )}
          </div>

          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-2xl font-mono font-bold text-slate-400 select-none">
              $
            </span>
            <input
              type="number"
              min="1"
              max={currentBalance}
              disabled={isSessionOver}
              value={inputVal}
              onChange={handleInputChange}
              className={`w-full bg-dark-950/90 pl-9 pr-24 py-3 rounded-xl font-mono text-3xl font-extrabold text-white border transition-all outline-none ${
                manualStake !== null
                  ? 'border-purple-500 shadow-glow-violet'
                  : 'border-purple-500/30 focus:border-purple-400 focus:shadow-glow-violet'
              } disabled:opacity-50`}
              placeholder="0"
            />
            {/* Quick Chips */}
            <div className="absolute right-2 flex items-center space-x-1">
              {[1, 5, 10].map((addon) => (
                <button
                  key={addon}
                  disabled={isSessionOver}
                  onClick={() => {
                    playClickSound();
                    const current = parseInt(inputVal, 10) || 0;
                    const nextVal = current + addon;
                    setInputVal(String(nextVal));
                    onSetManualStake(nextVal);
                  }}
                  className="px-2 py-1 rounded-lg bg-white/5 hover:bg-purple-600/30 border border-white/10 text-[10px] font-mono text-slate-300 disabled:opacity-40"
                >
                  +{addon}
                </button>
              ))}
            </div>
          </div>

          {/* Under-input risk indicators */}
          <div className="flex items-center justify-between mt-2 text-[10px] font-mono text-slate-400">
            <span>Algo: ${recommendedStake}</span>
            <span>Max: ${Math.floor(currentBalance)}</span>
            <span className={riskExposure > 20 ? 'text-amber-400' : 'text-slate-400'}>
              Risk: {riskExposure.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Expected Net Returns Box */}
        <div className="grid grid-cols-2 gap-2 mb-3 font-mono">
          <div className="p-2.5 rounded-xl bg-emerald-950/25 border border-emerald-500/25">
            <div className="flex items-center justify-between text-[10px] text-emerald-400 mb-0.5">
              <span>Potential Win</span>
              <ArrowUpRight className="w-3 h-3 text-emerald-400" />
            </div>
            <div className="text-lg font-bold text-emerald-300 text-glow-emerald">
              +${potentialNetProfit.toFixed(2)}
            </div>
            <div className="text-[9px] text-slate-400">{config.payout}x Payout</div>
          </div>

          <div className="p-2.5 rounded-xl bg-crimson-deep/20 border border-crimson-neon/25">
            <div className="flex items-center justify-between text-[10px] text-crimson-bright mb-0.5">
              <span>Potential Loss</span>
              <ArrowDownRight className="w-3 h-3 text-crimson-bright" />
            </div>
            <div className="text-lg font-bold text-crimson-bright text-glow-crimson">
              -${potentialLoss.toFixed(2)}
            </div>
            <div className="text-[9px] text-slate-400">100% Risk</div>
          </div>
        </div>

        {/* Giant Mobile Thumb-Friendly Action Buttons: WIN, LOSS, UNDO */}
        <div className="grid grid-cols-12 gap-2">
          
          {/* WIN Button */}
          <button
            onClick={handleWin}
            disabled={isSessionOver || boundedStake <= 0}
            className={`col-span-5 py-4 px-2 rounded-2xl font-display font-extrabold text-base tracking-wider uppercase transition-all duration-200 flex flex-col items-center justify-center space-y-0.5 ${
              isSessionOver || boundedStake <= 0
                ? 'opacity-40 cursor-not-allowed bg-emerald-950/40 border border-emerald-900/50 text-slate-500'
                : 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-glow-emerald border border-emerald-300/40 active:scale-95'
            } ${winAnim ? 'ring-4 ring-emerald-400 scale-105' : ''}`}
          >
            <div className="flex items-center space-x-1">
              <Check className="w-5 h-5 stroke-[3]" />
              <span>WIN</span>
            </div>
            <span className="text-[10px] font-mono text-emerald-200 font-normal">
              +${potentialNetProfit.toFixed(2)}
            </span>
          </button>

          {/* LOSS Button */}
          <button
            onClick={handleLoss}
            disabled={isSessionOver || boundedStake <= 0}
            className={`col-span-5 py-4 px-2 rounded-2xl font-display font-extrabold text-base tracking-wider uppercase transition-all duration-200 flex flex-col items-center justify-center space-y-0.5 ${
              isSessionOver || boundedStake <= 0
                ? 'opacity-40 cursor-not-allowed bg-rose-950/40 border border-rose-900/50 text-slate-500'
                : 'bg-gradient-to-r from-crimson-deep to-crimson-bright text-white shadow-glow-crimson border border-crimson-neon/40 active:scale-95'
            } ${lossAnim ? 'ring-4 ring-rose-500 scale-105' : ''}`}
          >
            <div className="flex items-center space-x-1">
              <X className="w-5 h-5 stroke-[3]" />
              <span>LOSS</span>
            </div>
            <span className="text-[10px] font-mono text-rose-200 font-normal">
              -${potentialLoss.toFixed(2)}
            </span>
          </button>

          {/* UNDO Button */}
          <button
            onClick={handleUndo}
            disabled={history.length === 0}
            className={`col-span-2 py-4 px-1 rounded-2xl font-mono font-bold text-xs uppercase transition-all flex flex-col items-center justify-center space-y-1 border ${
              history.length === 0
                ? 'opacity-30 cursor-not-allowed bg-white/5 border-white/5 text-slate-500'
                : 'bg-amber-500/15 border-amber-500/40 text-amber-300 active:scale-95'
            }`}
            title="Undo"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="text-[9px]">UNDO</span>
          </button>

        </div>

        {/* Progress indicators: Wins progress and Target progress */}
        <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-white/10 font-mono text-[10px]">
          <div>
            <div className="flex justify-between text-slate-400 mb-1">
              <span>Wins Quota</span>
              <span className="text-purple-300 font-bold">{wins} / {config.reqWins}</span>
            </div>
            <div className="w-full bg-dark-900 rounded-full h-1.5 overflow-hidden">
              <div 
                className="h-full bg-purple-500 rounded-full transition-all duration-500 shadow-glow-violet"
                style={{ width: `${Math.min(100, (wins / Math.max(1, config.reqWins)) * 100)}%` }}
              ></div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-slate-400 mb-1">
              <span>Target Profit</span>
              <span className="text-emerald-300 font-bold">${profit.toFixed(2)}</span>
            </div>
            <div className="w-full bg-dark-900 rounded-full h-1.5 overflow-hidden">
              <div 
                className="h-full bg-emerald-400 rounded-full transition-all duration-500 shadow-glow-emerald"
                style={{ width: `${Math.min(100, Math.max(0, (profit / Math.max(1, sessionState.config.targetProfit)) * 100))}%` }}
              ></div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
