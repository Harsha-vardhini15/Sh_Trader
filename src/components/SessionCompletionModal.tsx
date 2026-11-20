import React, { useEffect } from 'react';
import { 
  Trophy, 
  ShieldAlert, 
  Clock, 
  CheckCircle, 
  RotateCcw, 
  ArrowRight, 
  TrendingUp, 
  Percent, 
  Layers, 
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { SessionState, SessionStatus } from '../types';
import { playVictoryFanfare, playLossSound, playClickSound } from '../utils/soundEffects';

interface SessionCompletionModalProps {
  sessionState: SessionState;
  onRestartSession: () => void;
  onReviewAnalytics: () => void;
  onUndoLastTrade: () => void;
  onCloseModal: () => void;
}

export const SessionCompletionModal: React.FC<SessionCompletionModalProps> = ({
  sessionState,
  onRestartSession,
  onReviewAnalytics,
  onUndoLastTrade,
  onCloseModal,
}) => {
  const { sessionStatus, statusReason, profit, wins, losses, totalTradesUsed, currentBalance, initialCapital } = sessionState;

  if (sessionStatus === 'ACTIVE' || sessionStatus === 'IDLE') {
    return null;
  }

  const isSuccess = sessionStatus === 'TARGET_ACHIEVED' || sessionStatus === 'REQUIRED_WINS_COMPLETED';

  useEffect(() => {
    if (isSuccess) {
      playVictoryFanfare();
      try {
        // High-end celebration confetti cannon
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#a855f7', '#10b981', '#38bdf8', '#fbbf24'],
        });
      } catch {
        // Ignore
      }
    } else {
      playLossSound();
    }
  }, [sessionStatus, isSuccess]);

  const winRate = totalTradesUsed > 0 ? (wins / totalTradesUsed) * 100 : 0;
  const netROI = initialCapital > 0 ? (profit / initialCapital) * 100 : 0;

  const getStatusDetails = () => {
    switch (sessionStatus) {
      case 'TARGET_ACHIEVED':
        return {
          title: 'TARGET PROFIT ACHIEVED!',
          badge: 'GOAL COMPLETED',
          icon: Trophy,
          iconColor: 'text-amber-400 bg-amber-500/10 border-amber-500/30 shadow-glow-emerald',
          borderColor: 'border-emerald-500/40',
          gradientBg: 'from-emerald-950/40 via-dark-900/95 to-dark-950',
          textColor: 'text-emerald-400',
        };
      case 'REQUIRED_WINS_COMPLETED':
        return {
          title: 'REQUIRED WINS COMPLETED!',
          badge: 'QUOTA MET',
          icon: CheckCircle,
          iconColor: 'text-purple-400 bg-purple-500/10 border-purple-500/30 shadow-glow-violet',
          borderColor: 'border-purple-500/40',
          gradientBg: 'from-purple-950/40 via-dark-900/95 to-dark-950',
          textColor: 'text-purple-300',
        };
      case 'STOP_LOSS_REACHED':
        return {
          title: 'STOP LOSS TRIGGERED',
          badge: 'RISK PROTOCOL HALT',
          icon: ShieldAlert,
          iconColor: 'text-crimson-bright bg-crimson-deep/20 border-crimson-neon/30 shadow-glow-crimson',
          borderColor: 'border-crimson-neon/40',
          gradientBg: 'from-crimson-deep/30 via-dark-900/95 to-dark-950',
          textColor: 'text-crimson-bright',
        };
      case 'TRADE_LIMIT_REACHED':
      default:
        return {
          title: 'TRADE LIMIT REACHED',
          badge: 'SESSION CEILING',
          icon: Clock,
          iconColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30 shadow-glow-cyan',
          borderColor: 'border-cyan-500/40',
          gradientBg: 'from-cyan-950/40 via-dark-900/95 to-dark-950',
          textColor: 'text-cyan-300',
        };
    }
  };

  const details = getStatusDetails();
  const Icon = details.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className={`relative w-full max-w-lg rounded-3xl p-6 sm:p-8 bg-gradient-to-b ${details.gradientBg} border ${details.borderColor} shadow-2xl`}>
        
        {/* Close / Dismiss button */}
        <button
          onClick={onCloseModal}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Status Icon */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className={`w-16 h-16 rounded-2xl border flex items-center justify-center mb-3 ${details.iconColor}`}>
            <Icon className="w-8 h-8" />
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider uppercase bg-white/5 border border-white/10 text-slate-300 mb-2">
            {details.badge}
          </span>
          <h2 className={`font-display font-black text-2xl tracking-tight ${details.textColor}`}>
            {details.title}
          </h2>
          <p className="text-xs text-slate-300 font-mono mt-1 max-w-sm">
            {statusReason || 'Terminal session has concluded based on pre-set mathematical thresholds.'}
          </p>
        </div>

        {/* Performance Statistics Grid */}
        <div className="grid grid-cols-2 gap-3 mb-6 font-mono text-xs">
          
          <div className="p-3.5 rounded-xl bg-dark-950/80 border border-white/5">
            <span className="text-slate-400 block mb-1">Final Balance</span>
            <span className="text-lg font-bold text-white">
              ${currentBalance.toFixed(2)}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-dark-950/80 border border-white/5">
            <span className="text-slate-400 block mb-1">Total Net P&L</span>
            <span className={`text-lg font-bold ${profit >= 0 ? 'text-emerald-400' : 'text-crimson-bright'}`}>
              {profit >= 0 ? '+' : ''}${profit.toFixed(2)} ({netROI.toFixed(1)}%)
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-dark-950/80 border border-white/5">
            <span className="text-slate-400 block mb-1">Win Rate</span>
            <span className="text-lg font-bold text-purple-300">
              {winRate.toFixed(1)}% <span className="text-xs text-slate-500">({wins}W / {losses}L)</span>
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-dark-950/80 border border-white/5">
            <span className="text-slate-400 block mb-1">Trades Utilized</span>
            <span className="text-lg font-bold text-cyan-300">
              {totalTradesUsed} trades
            </span>
          </div>

        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <button
            onClick={() => {
              playClickSound();
              onRestartSession();
            }}
            className="w-full py-3.5 px-4 rounded-xl font-display font-bold text-sm tracking-wide bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-glow-violet border border-purple-400/40 flex items-center justify-center space-x-2 transition-all hover:scale-[1.01]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>START NEW SESSION</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                playClickSound();
                onReviewAnalytics();
              }}
              className="py-2.5 px-3 rounded-xl font-mono text-xs font-semibold bg-dark-900 hover:bg-dark-850 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center space-x-1.5 transition-all"
            >
              <TrendingUp className="w-3.5 h-3.5 text-purple-400" />
              <span>Review Analytics</span>
            </button>

            <button
              onClick={() => {
                playClickSound();
                onUndoLastTrade();
              }}
              className="py-2.5 px-3 rounded-xl font-mono text-xs font-semibold bg-dark-900 hover:bg-dark-850 border border-white/10 text-amber-300 hover:text-amber-200 flex items-center justify-center space-x-1.5 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span>Undo Last Trade</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
