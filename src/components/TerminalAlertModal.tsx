import React, { useEffect } from 'react';
import { 
  CheckCircle, 
  Trophy, 
  Clock, 
  ShieldAlert, 
  X, 
  ArrowRight, 
  RotateCcw, 
  TrendingUp, 
  History, 
  Sparkles,
  Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { playVictoryFanfare, playLossSound, playClickSound } from '../utils/soundEffects';

export type AlertModalType = 'REQUIRED_WINS' | 'TARGET_ACHIEVED' | 'STOP_LOSS' | 'TRADES_LIMIT';

interface TerminalAlertModalProps {
  isOpen: boolean;
  type: AlertModalType;
  onClose: () => void;
  onResetSession: () => void;
  onOpenHistory?: () => void;
  stats: {
    profit: number;
    targetDollar: number;
    currentBalance: number;
    initialBankroll: number;
    wins: number;
    reqWins: number;
    losses: number;
    tradesUsed: number;
    totalTrades: number;
    stopLossAmount?: number;
  };
}

export const TerminalAlertModal: React.FC<TerminalAlertModalProps> = ({
  isOpen,
  type,
  onClose,
  onResetSession,
  onOpenHistory,
  stats,
}) => {
  if (!isOpen) return null;

  const isWinType = type === 'REQUIRED_WINS' || type === 'TARGET_ACHIEVED';
  const isTargetHit = type === 'TARGET_ACHIEVED';
  const isLossType = type === 'STOP_LOSS';

  useEffect(() => {
    if (isWinType) {
      playVictoryFanfare();
      try {
        confetti({
          particleCount: 110,
          spread: 80,
          origin: { y: 0.55 },
          colors: ['#10b981', '#a855f7', '#38bdf8', '#fbbf24'],
        });
      } catch {}
    } else if (isLossType) {
      playLossSound();
    }
  }, [isOpen, type]);

  const winRate = stats.tradesUsed > 0 ? ((stats.wins / stats.tradesUsed) * 100).toFixed(1) : '0.0';
  const roiPct = stats.initialBankroll > 0 ? ((stats.profit / stats.initialBankroll) * 100).toFixed(1) : '0.0';
  const targetPct = stats.targetDollar > 0 ? Math.min(100, Math.round((stats.profit / stats.targetDollar) * 100)) : 100;

  // Theming based on alert type
  const getConfig = () => {
    switch (type) {
      case 'REQUIRED_WINS':
        return {
          pill: 'QUOTA COMPLETED',
          pillColor: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300',
          title: `Required Wins (${stats.wins}) Achieved!`,
          subtitle: `Disciplined Execution: Win quota successfully reached.`,
          icon: CheckCircle,
          iconRing: 'from-emerald-500 to-teal-400 text-emerald-400 shadow-[0_0_35px_rgba(16,185,129,0.5)]',
          border: 'border-emerald-500/40 shadow-[0_0_60px_rgba(16,185,129,0.25)]',
          gradientBg: 'from-[#0a1812]/95 via-[#0c0a18]/95 to-[#07060b]/98',
          accentColor: 'text-emerald-400',
        };
      case 'TARGET_ACHIEVED':
        return {
          pill: 'TARGET HIT • CELEBRATION',
          pillColor: 'bg-amber-500/15 border-amber-500/30 text-amber-300',
          title: 'Profit Target Has Been Hit!',
          subtitle: `Outstanding trading! You hit your $${stats.targetDollar.toFixed(2)} target profit.`,
          icon: Trophy,
          iconRing: 'from-amber-400 to-yellow-500 text-amber-300 shadow-[0_0_35px_rgba(245,158,11,0.5)]',
          border: 'border-amber-500/40 shadow-[0_0_60px_rgba(245,158,11,0.25)]',
          gradientBg: 'from-[#1a1406]/95 via-[#0c0a18]/95 to-[#07060b]/98',
          accentColor: 'text-amber-400',
        };
      case 'STOP_LOSS':
        return {
          pill: 'RISK PROTOCOL HALT',
          pillColor: 'bg-rose-500/15 border-rose-500/30 text-rose-300',
          title: 'Stop Loss Triggered!',
          subtitle: `Capital protection activated. Loss threshold reached.`,
          icon: ShieldAlert,
          iconRing: 'from-rose-500 to-red-600 text-rose-400 shadow-[0_0_35px_rgba(244,63,94,0.5)]',
          border: 'border-rose-500/40 shadow-[0_0_60px_rgba(244,63,94,0.25)]',
          gradientBg: 'from-[#1c080e]/95 via-[#0c0a18]/95 to-[#07060b]/98',
          accentColor: 'text-rose-400',
        };
      case 'TRADES_LIMIT':
      default:
        return {
          pill: 'SESSION LIMIT REACHED',
          pillColor: 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300',
          title: `All ${stats.totalTrades} Trades Used`,
          subtitle: `Trading session completed. Evaluate results before continuing.`,
          icon: Clock,
          iconRing: 'from-cyan-400 to-blue-500 text-cyan-300 shadow-[0_0_35px_rgba(6,182,212,0.5)]',
          border: 'border-cyan-500/40 shadow-[0_0_60px_rgba(6,182,212,0.25)]',
          gradientBg: 'from-[#081520]/95 via-[#0c0a18]/95 to-[#07060b]/98',
          accentColor: 'text-cyan-400',
        };
    }
  };

  const config = getConfig();
  const Icon = config.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fadeIn">
      
      {/* Background ambient lighting */}
      <div className="absolute inset-0 bg-cyber-grid opacity-20 pointer-events-none"></div>

      {/* Modal Card */}
      <div className={`relative w-full max-w-md rounded-3xl p-6 sm:p-7 bg-gradient-to-b ${config.gradientBg} border ${config.border} backdrop-blur-2xl transition-all duration-300 transform scale-100`}>
        
        {/* Dismiss X Button */}
        <button
          onClick={() => {
            playClickSound();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          title="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Section */}
        <div className="flex flex-col items-center text-center mb-5">
          
          {/* Animated Glow Emblem */}
          <div className="relative group mb-3">
            <div className={`absolute -inset-1.5 rounded-2xl bg-gradient-to-r ${config.iconRing} blur-lg opacity-75 group-hover:opacity-100 transition duration-300`}></div>
            <div className="relative w-16 h-16 rounded-2xl bg-[#090714] border border-white/20 flex items-center justify-center shadow-2xl">
              <Icon className="w-8 h-8" />
            </div>
          </div>

          {/* Badge Pill */}
          <span className={`px-3 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border mb-2 ${config.pillColor}`}>
            {config.pill}
          </span>

          {/* Main Title */}
          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white tracking-tight leading-snug">
            {config.title}
          </h2>

          {/* Subtitle */}
          <p className="text-xs font-mono text-slate-300 mt-1 max-w-xs">
            {config.subtitle}
          </p>
        </div>

        {/* Detailed Performance Metric Matrix */}
        <div className="grid grid-cols-2 gap-2.5 mb-5 font-mono text-xs">
          
          {/* Profit vs Target */}
          <div className="p-3 rounded-2xl bg-[#090b14]/80 border border-white/10 flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 uppercase tracking-wide">Net Profit</span>
            <div className="flex items-baseline space-x-1 mt-1">
              <span className={`text-base font-extrabold ${stats.profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                ${stats.profit.toFixed(2)}
              </span>
              <span className="text-[10px] text-slate-400">/ ${stats.targetDollar.toFixed(2)}</span>
            </div>
            <div className="w-full h-1 bg-slate-800 rounded-full mt-2 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-300 rounded-full" 
                style={{ width: `${Math.max(0, targetPct)}%` }}
              ></div>
            </div>
          </div>

          {/* Current Balance */}
          <div className="p-3 rounded-2xl bg-[#090b14]/80 border border-white/10 flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 uppercase tracking-wide">Account Balance</span>
            <span className="text-base font-extrabold text-white mt-1">
              ${stats.currentBalance.toFixed(2)}
            </span>
            <span className={`text-[10px] font-semibold ${Number(roiPct) >= 0 ? 'text-emerald-400' : 'text-rose-400'} mt-1`}>
              {Number(roiPct) >= 0 ? '+' : ''}{roiPct}% ROI
            </span>
          </div>

          {/* Win Rate */}
          <div className="p-3 rounded-2xl bg-[#090b14]/80 border border-white/10 flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 uppercase tracking-wide">Win Rate</span>
            <span className="text-base font-extrabold text-emerald-400 mt-1">
              {winRate}%
            </span>
            <span className="text-[10px] text-slate-400 mt-1">
              {stats.wins} Won • {stats.losses} Lost
            </span>
          </div>

          {/* Trades Quota */}
          <div className="p-3 rounded-2xl bg-[#090b14]/80 border border-white/10 flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 uppercase tracking-wide">Trades Efficiency</span>
            <span className="text-base font-extrabold text-purple-300 mt-1">
              {stats.tradesUsed} / {stats.totalTrades}
            </span>
            <span className="text-[10px] text-slate-400 mt-1">
              {stats.wins} / {stats.reqWins} Req. Wins
            </span>
          </div>

        </div>

        {/* Action Buttons Row */}
        <div className="space-y-2 pt-1 font-mono">
          
          {/* Primary Action Button */}
          <button
            type="button"
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="w-full py-3 px-4 rounded-xl font-display font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-white shadow-glow-emerald border border-emerald-300/40 transition-all active:scale-95 flex items-center justify-center space-x-2"
          >
            <Sparkles className="w-4 h-4 text-emerald-200" />
            <span>OK, Got It!</span>
          </button>

          {/* Secondary Buttons Row */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                onResetSession();
                onClose();
              }}
              className="py-2.5 px-3 rounded-xl font-bold text-[11px] bg-[#130f24] hover:bg-[#1a1532] text-slate-200 border border-white/10 hover:border-purple-500/40 transition-all active:scale-95 flex items-center justify-center space-x-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5 text-purple-400" />
              <span>Reset Session</span>
            </button>

            {onOpenHistory && (
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  onClose();
                  onOpenHistory();
                }}
                className="py-2.5 px-3 rounded-xl font-bold text-[11px] bg-[#130f24] hover:bg-[#1a1532] text-slate-200 border border-white/10 hover:border-purple-500/40 transition-all active:scale-95 flex items-center justify-center space-x-1.5"
              >
                <History className="w-3.5 h-3.5 text-blue-400" />
                <span>View History</span>
              </button>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
