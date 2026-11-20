import React from 'react';
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Activity, 
  Layers, 
  ArrowUpRight, 
  ArrowDownRight 
} from 'lucide-react';
import { SessionState } from '../types';
import { resolveTargetProfit } from '../engine/stakingEngine';

interface CapitalOverviewProps {
  sessionState: SessionState;
}

export const CapitalOverview: React.FC<CapitalOverviewProps> = ({ sessionState }) => {
  const { config, initialCapital, currentBalance, profit, totalTradesUsed } = sessionState;
  const effectiveTarget = resolveTargetProfit(config.bankroll, config.targetProfit, config.targetType);
  const remainingTarget = Math.max(0, effectiveTarget - profit);
  const profitPercent = initialCapital > 0 ? (profit / initialCapital) * 100 : 0;
  const targetProgress = effectiveTarget > 0 ? Math.min(100, Math.max(0, (profit / effectiveTarget) * 100)) : 0;
  const isProfitable = profit >= 0;

  return (
    <div className="px-4 py-3">
      {/* 2x3 Grid tailored for mobile phones */}
      <div className="grid grid-cols-2 gap-2.5">
        
        {/* 1. Initial Capital */}
        <div className="glass-panel p-3 rounded-2xl border border-purple-500/15">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Bankroll</span>
            <Wallet className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="font-mono font-bold text-lg text-slate-100">
            ${initialCapital.toFixed(2)}
          </div>
          <div className="text-[9px] text-slate-500 font-mono">Starting Capital</div>
        </div>

        {/* 2. Current Balance */}
        <div className="glass-panel p-3 rounded-2xl border border-purple-500/15">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Balance</span>
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className={`font-mono font-bold text-lg ${
            isProfitable ? 'text-emerald-400 text-glow-emerald' : 'text-crimson-bright text-glow-crimson'
          }`}>
            ${currentBalance.toFixed(2)}
          </div>
          <div className="text-[9px] text-slate-500 font-mono">Current Net</div>
        </div>

        {/* 3. Total Profit/Loss */}
        <div className={`glass-panel p-3 rounded-2xl border ${
          profit >= 0 ? 'border-emerald-500/25' : 'border-rose-500/25'
        }`}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Total P&L</span>
            {profit >= 0 ? <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> : <TrendingDown className="w-3.5 h-3.5 text-crimson-bright" />}
          </div>
          <div className={`font-mono font-bold text-lg flex items-center ${
            profit >= 0 ? 'text-emerald-400' : 'text-crimson-bright'
          }`}>
            {profit >= 0 ? '+' : ''}${profit.toFixed(2)}
          </div>
          <div className={`text-[9px] font-mono flex items-center ${
            profit >= 0 ? 'text-emerald-400' : 'text-crimson-neon'
          }`}>
            {profit >= 0 ? <ArrowUpRight className="w-2.5 h-2.5 mr-0.5" /> : <ArrowDownRight className="w-2.5 h-2.5 mr-0.5" />}
            <span>{profitPercent >= 0 ? '+' : ''}{profitPercent.toFixed(1)}%</span>
          </div>
        </div>

        {/* 4. Target Profit */}
        <div className="glass-panel p-3 rounded-2xl border border-purple-500/15">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Target</span>
            <Target className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="font-mono font-bold text-lg text-slate-100">
            ${effectiveTarget.toFixed(2)}
          </div>
          <div className="w-full bg-dark-900 rounded-full h-1 mt-1.5 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-purple-500 to-emerald-400 h-1 rounded-full transition-all duration-500 shadow-glow-emerald"
              style={{ width: `${Math.max(0, Math.min(100, targetProgress))}%` }}
            ></div>
          </div>
        </div>

        {/* 5. Remaining Target */}
        <div className="glass-panel p-3 rounded-2xl border border-purple-500/15">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Remaining</span>
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="font-mono font-bold text-lg text-cyan-300">
            ${remainingTarget.toFixed(2)}
          </div>
          <div className="text-[9px] text-slate-500 font-mono">
            {profit >= effectiveTarget ? 'Goal Reached!' : `${(100 - targetProgress).toFixed(0)}% to go`}
          </div>
        </div>

        {/* 6. Trades Used */}
        <div className="glass-panel p-3 rounded-2xl border border-purple-500/15">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Trades</span>
            <Activity className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="font-mono font-bold text-lg text-slate-100">
            {totalTradesUsed} <span className="text-xs font-normal text-slate-500">/ {config.trades}</span>
          </div>
          <div className="text-[9px] text-slate-500 font-mono">
            {Math.max(0, config.trades - totalTradesUsed)} left
          </div>
        </div>

      </div>
    </div>
  );
};
