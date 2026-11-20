import React from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  Percent, 
  Flame, 
  ShieldAlert, 
  Crosshair,
  Gauge
} from 'lucide-react';
import { SessionState } from '../types';

interface TradingStatsProps {
  sessionState: SessionState;
}

export const TradingStats: React.FC<TradingStatsProps> = ({ sessionState }) => {
  const { config, wins, losses, totalTradesUsed } = sessionState;

  const winRate = totalTradesUsed > 0 ? (wins / totalTradesUsed) * 100 : 0;
  const lossRate = totalTradesUsed > 0 ? (losses / totalTradesUsed) * 100 : 0;
  const remainingWins = Math.max(0, config.reqWins - wins);
  const breakEvenRate = (1 / config.payout) * 100;
  const winRateDelta = winRate - breakEvenRate;

  return (
    <div className="glass-panel p-5 rounded-2xl border border-purple-500/20 mb-6">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/5">
        <div className="flex items-center space-x-2">
          <div className="p-1 rounded-md bg-purple-500/10 text-purple-400">
            <Gauge className="w-4 h-4" />
          </div>
          <h3 className="font-display font-bold text-sm tracking-wide uppercase text-slate-200">
            Session Performance Matrix
          </h3>
        </div>
        <div className="flex items-center space-x-2 text-xs font-mono">
          <span className="text-slate-400">Target Winrate:</span>
          <span className="px-2 py-0.5 rounded bg-purple-900/40 border border-purple-500/30 text-purple-300 font-semibold">
            {((config.reqWins / config.trades) * 100).toFixed(0)}%
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        
        {/* Total Wins */}
        <div className="p-3 rounded-xl bg-dark-900/60 border border-emerald-500/20">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-mono">Total Wins</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-mono font-bold text-emerald-400">
            {wins}
          </div>
          <div className="text-[10px] text-slate-500 font-mono mt-0.5">
            Success Trades
          </div>
        </div>

        {/* Total Losses */}
        <div className="p-3 rounded-xl bg-dark-900/60 border border-crimson-neon/20">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-mono">Total Losses</span>
            <XCircle className="w-3.5 h-3.5 text-crimson-bright" />
          </div>
          <div className="text-xl font-mono font-bold text-crimson-bright">
            {losses}
          </div>
          <div className="text-[10px] text-slate-500 font-mono mt-0.5">
            Deficit Trades
          </div>
        </div>

        {/* Win Rate */}
        <div className="p-3 rounded-xl bg-dark-900/60 border border-purple-500/20">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-mono">Win Rate</span>
            <Percent className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className={`text-xl font-mono font-bold ${
            totalTradesUsed === 0 ? 'text-slate-400' : winRate >= breakEvenRate ? 'text-emerald-400' : 'text-crimson-bright'
          }`}>
            {totalTradesUsed > 0 ? `${winRate.toFixed(1)}%` : '0.0%'}
          </div>
          <div className="text-[10px] font-mono mt-0.5 flex items-center space-x-1">
            {totalTradesUsed > 0 ? (
              <span className={winRateDelta >= 0 ? 'text-emerald-400' : 'text-crimson-neon'}>
                {winRateDelta >= 0 ? '+' : ''}{winRateDelta.toFixed(1)}% vs BEP
              </span>
            ) : (
              <span className="text-slate-500">BEP: {breakEvenRate.toFixed(1)}%</span>
            )}
          </div>
        </div>

        {/* Remaining Wins */}
        <div className="p-3 rounded-xl bg-dark-900/60 border border-indigo-500/20">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-mono">Remaining Wins</span>
            <Crosshair className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl font-mono font-bold text-indigo-300">
            {remainingWins} <span className="text-xs text-slate-500 font-normal">/ {config.reqWins}</span>
          </div>
          <div className="text-[10px] text-slate-500 font-mono mt-0.5">
            {wins >= config.reqWins ? 'Quota Complete!' : `${remainingWins} required`}
          </div>
        </div>

        {/* Loss Surcharge */}
        <div className="p-3 rounded-xl bg-dark-900/60 border border-orange-500/20">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-mono">Loss Recovery</span>
            <Flame className="w-3.5 h-3.5 text-orange-400" />
          </div>
          <div className="text-xl font-mono font-bold text-orange-300">
            {config.mode === 'TARGET_WIN1' 
              ? (sessionState.profit < 0 ? `+$${Math.abs(sessionState.profit).toFixed(0)}` : '0%') 
              : `+${(losses * 30)}%`
            }
          </div>
          <div className="text-[10px] text-slate-500 font-mono mt-0.5">
            {config.mode === 'TARGET_WIN1' ? 'Deficit Buffer' : `${losses} losses × 0.30`}
          </div>
        </div>

        {/* Stop Loss Threshold */}
        <div className="p-3 rounded-xl bg-dark-900/60 border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-mono">Stop Loss</span>
            <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="text-xl font-mono font-bold text-slate-200">
            {config.stopLoss > 0 ? `$${config.stopLoss.toFixed(0)}` : 'Capital Limit'}
          </div>
          <div className="text-[10px] text-slate-500 font-mono mt-0.5">
            {config.stopLoss > 0 ? `Max Loss: -$${config.stopLoss}` : 'Zero Balance'}
          </div>
        </div>

      </div>
    </div>
  );
};
