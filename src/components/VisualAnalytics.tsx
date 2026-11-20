import React from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  Cell, 
  PieChart, 
  Pie 
} from 'recharts';
import { 
  TrendingUp, 
  BarChart3, 
  PieChart as PieIcon, 
  Activity, 
  CheckCircle2, 
  XCircle,
  HelpCircle
} from 'lucide-react';
import { SessionState } from '../types';

interface VisualAnalyticsProps {
  sessionState: SessionState;
}

export const VisualAnalytics: React.FC<VisualAnalyticsProps> = ({ sessionState }) => {
  const { initialCapital, history, wins, losses, profit, totalTradesUsed, config } = sessionState;

  // Build sequential timeline starting from Trade #0 (Initial)
  // History is newest-first, so reverse it for chronology
  const chronologicalHistory = [...history].reverse();

  const balanceData = [
    {
      trade: 0,
      label: 'Start',
      balance: initialCapital,
      profit: 0,
      stake: 0,
      result: 'START',
    },
    ...chronologicalHistory.map((item) => ({
      trade: item.tradeNumber,
      label: `#${item.tradeNumber}`,
      balance: item.balanceAfter,
      profit: item.profitAfter,
      stake: item.stake,
      result: item.result,
    })),
  ];

  // Win vs Loss distribution data
  const pieData = [
    { name: 'Wins', value: wins, color: '#10b981' },
    { name: 'Losses', value: losses, color: '#f43f5e' },
  ];

  const breakEvenRate = (1 / config.payout) * 100;
  const currentWinRate = totalTradesUsed > 0 ? (wins / totalTradesUsed) * 100 : 0;

  return (
    <div className="space-y-6 mb-8">
      
      {/* Top row: Balance Progression Curve & Win/Loss Ratio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Balance Progression Area Chart */}
        <div className="lg:col-span-8 glass-panel p-6 rounded-3xl border border-purple-500/20">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/5">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-display font-bold text-sm tracking-wide text-slate-100">
                  EQUITY PROGRESSION CURVE
                </h4>
                <p className="text-[11px] text-slate-400 font-mono">
                  Real-time dynamic balance trajectory
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[11px] font-mono text-slate-400">Current Equity: </span>
              <span className={`font-mono font-bold text-sm ${profit >= 0 ? 'text-emerald-400' : 'text-crimson-bright'}`}>
                ${sessionState.currentBalance.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={balanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="balanceGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="label" 
                  stroke="#64748b" 
                  fontSize={11} 
                  tickLine={false} 
                />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={11} 
                  tickLine={false}
                  domain={['dataMin - 5', 'dataMax + 5']}
                  tickFormatter={(val) => `$${val}`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="p-3 bg-dark-950/95 border border-purple-500/40 rounded-xl shadow-2xl backdrop-blur-md font-mono text-xs">
                          <div className="font-bold text-purple-300 mb-1">
                            {data.trade === 0 ? 'Initial Bankroll' : `Trade #${data.trade} (${data.result})`}
                          </div>
                          <div className="text-slate-300">Balance: <span className="font-bold text-white">${data.balance.toFixed(2)}</span></div>
                          <div className="text-slate-300">Cumulative P&L: <span className={`font-bold ${data.profit >= 0 ? 'text-emerald-400' : 'text-crimson-bright'}`}>
                            {data.profit >= 0 ? '+' : ''}${data.profit.toFixed(2)}
                          </span></div>
                          {data.trade > 0 && <div className="text-slate-400">Stake Used: ${data.stake}</div>}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="balance" 
                  stroke="#a855f7" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#balanceGlow)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Win/Loss Distribution Donut Chart */}
        <div className="lg:col-span-4 glass-panel p-6 rounded-3xl border border-purple-500/20 flex flex-col justify-between">
          <div className="flex items-center space-x-2 pb-4 border-b border-white/5">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <PieIcon className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-display font-bold text-sm tracking-wide text-slate-100">
                DISTRIBUTION MATRIX
              </h4>
              <p className="text-[11px] text-slate-400 font-mono">
                Win vs Loss Ratio
              </p>
            </div>
          </div>

          <div className="h-44 relative flex items-center justify-center my-2">
            {totalTradesUsed === 0 ? (
              <div className="text-center font-mono text-xs text-slate-500">
                Awaiting trade executions
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="font-mono text-xl font-bold text-white">
                    {currentWinRate.toFixed(0)}%
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 uppercase">
                    Win Rate
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Legend and break-even comparison */}
          <div className="space-y-2 pt-2 border-t border-white/5 font-mono text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                <span className="text-slate-300">Wins ({wins})</span>
              </div>
              <span className="text-emerald-400 font-bold">
                {totalTradesUsed > 0 ? ((wins / totalTradesUsed) * 100).toFixed(1) : '0.0'}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-crimson-bright"></span>
                <span className="text-slate-300">Losses ({losses})</span>
              </div>
              <span className="text-crimson-bright font-bold">
                {totalTradesUsed > 0 ? ((losses / totalTradesUsed) * 100).toFixed(1) : '0.0'}%
              </span>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-white/5 text-[11px] text-slate-400">
              <span>Required Break-Even:</span>
              <span className="text-purple-300 font-bold">{breakEvenRate.toFixed(1)}%</span>
            </div>
          </div>

        </div>

      </div>

      {/* Cumulative Profit / Loss Bar Chart */}
      <div className="glass-panel p-6 rounded-3xl border border-purple-500/20">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/5">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-display font-bold text-sm tracking-wide text-slate-100">
                TRADE-BY-TRADE P&L OSCILLATOR
              </h4>
              <p className="text-[11px] text-slate-400 font-mono">
                Individual trade net returns ($)
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {chronologicalHistory.length} trades recorded
          </span>
        </div>

        <div className="h-48 w-full">
          {chronologicalHistory.length === 0 ? (
            <div className="h-full flex items-center justify-center font-mono text-xs text-slate-500">
              No trade data available yet. Execute trades in the Terminal to populate analytics.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chronologicalHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis 
                  dataKey="tradeNumber" 
                  stroke="#64748b" 
                  fontSize={11} 
                  tickFormatter={(val) => `#${val}`}
                />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={11} 
                  tickFormatter={(val) => `$${val}`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="p-3 bg-dark-950/95 border border-purple-500/40 rounded-xl shadow-2xl backdrop-blur-md font-mono text-xs">
                          <div className="font-bold text-slate-200 mb-1">
                            Trade #{data.tradeNumber} ({data.result})
                          </div>
                          <div>Stake: ${data.stake}</div>
                          <div className={data.profitChange >= 0 ? 'text-emerald-400' : 'text-crimson-bright'}>
                            P&L: {data.profitChange >= 0 ? '+' : ''}${data.profitChange.toFixed(2)}
                          </div>
                          <div className="text-slate-400">Mode: {data.mode}</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="profitChange" radius={[4, 4, 0, 0]}>
                  {chronologicalHistory.map((entry, index) => (
                    <Cell 
                      key={`bar-${index}`} 
                      fill={entry.profitChange >= 0 ? '#10b981' : '#f43f5e'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

    </div>
  );
};
