import React, { useState, useMemo } from 'react';
import { Flame, Trophy, TrendingUp, Calendar, Zap, ShieldCheck } from 'lucide-react';
import { TradeRecord } from '../types';
import { getDailyPnLMap, DayPnLSummary } from '../services/supabaseService';

interface LeetCodeHeatmapProps {
  trades: TradeRecord[];
}

export const LeetCodeHeatmap: React.FC<LeetCodeHeatmapProps> = ({ trades }) => {
  const [hoveredDay, setHoveredDay] = useState<{
    dateStr: string;
    summary?: DayPnLSummary;
    x: number;
    y: number;
  } | null>(null);

  // Calculate daily PnL mapping
  const dailyMap = useMemo(() => {
    return getDailyPnLMap(trades);
  }, [trades]);

  // Generate trailing 364 days (52 weeks x 7 days) ending today
  const { weeks, stats } = useMemo(() => {
    const today = new Date();
    const resultWeeks: { dateStr: string; dateObj: Date; dayOfWeek: number }[][] = [];
    
    // Total days: 52 weeks = 364 days
    const totalDays = 52 * 7;
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - totalDays + 1);

    let currentWeek: { dateStr: string; dateObj: Date; dayOfWeek: number }[] = [];

    let totalProfit = 0;
    let greenDays = 0;
    let redDays = 0;
    let currentStreak = 0;
    let maxStreak = 0;
    let activeDaysCount = 0;
    let bestDayProfit = 0;

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const dayOfWeek = d.getDay(); // 0 is Sun, 6 is Sat

      currentWeek.push({
        dateStr,
        dateObj: d,
        dayOfWeek,
      });

      if (currentWeek.length === 7 || i === totalDays - 1) {
        resultWeeks.push(currentWeek);
        currentWeek = [];
      }

      // Compute statistics
      const dayData = dailyMap[dateStr];
      if (dayData && dayData.tradeCount > 0) {
        activeDaysCount++;
        totalProfit += dayData.profit;
        if (dayData.profit > 0) {
          greenDays++;
          currentStreak++;
          if (currentStreak > maxStreak) maxStreak = currentStreak;
          if (dayData.profit > bestDayProfit) bestDayProfit = dayData.profit;
        } else if (dayData.profit < 0) {
          redDays++;
          currentStreak = 0;
        }
      } else {
        currentStreak = 0;
      }
    }

    return {
      weeks: resultWeeks,
      stats: {
        totalProfit,
        greenDays,
        redDays,
        maxStreak,
        activeDaysCount,
        bestDayProfit,
      },
    };
  }, [dailyMap]);

  // Cell coloring logic
  const getCellColor = (dateStr: string) => {
    const data = dailyMap[dateStr];
    if (!data || data.tradeCount === 0) {
      return 'bg-[#151226]/60 border border-white/5 hover:border-purple-400/50';
    }

    const p = data.profit;
    if (p > 50) return 'bg-emerald-400 border border-emerald-300 shadow-[0_0_10px_rgba(52,211,153,0.8)]';
    if (p > 20) return 'bg-emerald-500 border border-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.6)]';
    if (p > 5) return 'bg-emerald-600 border border-emerald-500';
    if (p > 0) return 'bg-emerald-700/90 border border-emerald-600';
    if (p === 0) return 'bg-cyan-700/80 border border-cyan-500';
    if (p > -10) return 'bg-rose-900/90 border border-rose-800';
    if (p > -30) return 'bg-rose-700 border border-rose-600 shadow-[0_0_8px_rgba(225,29,72,0.5)]';
    return 'bg-crimson-bright border border-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.8)]';
  };

  return (
    <div className="w-full glass-panel p-5 rounded-2xl border border-purple-500/20 shadow-2xl relative mt-4">
      
      {/* Background Watermark Highlight */}
      <div className="absolute right-0 bottom-0 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl pointer-events-none overflow-hidden"></div>

      {/* Header & Metrics Bar */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between pb-4 mb-3 border-b border-white/10 gap-3">
        
        {/* Title */}
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 shadow-glow-violet">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h4 className="font-display font-extrabold text-sm text-white tracking-wide">
                Trading Activity & PnL Heatmap
              </h4>
              <span className="px-2 py-0.2 rounded-full text-[9px] font-mono font-bold bg-purple-500/20 border border-purple-500/30 text-purple-300 uppercase">
                365-Day Matrix
              </span>
            </div>
            <p className="text-[11px] font-mono text-slate-400 mt-0.5">
              Daily visual distribution of trading performance inspired by LeetCode contribution grids.
            </p>
          </div>
        </div>

        {/* Executive Heatmap Statistics */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          
          {/* Total Cumulative PnL */}
          <div className="px-3 py-1.5 rounded-xl bg-dark-900/90 border border-white/10 flex items-center space-x-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400 text-[10px] uppercase">All-Time PnL:</span>
            <span className={`font-bold ${stats.totalProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {stats.totalProfit >= 0 ? '+' : ''}${stats.totalProfit.toFixed(2)}
            </span>
          </div>

          {/* Green vs Red Days */}
          <div className="px-3 py-1.5 rounded-xl bg-dark-900/90 border border-white/10 flex items-center space-x-2">
            <span className="text-emerald-400 font-bold flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
              <span>{stats.greenDays} Win Days</span>
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-rose-400 font-bold flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-rose-400 inline-block"></span>
              <span>{stats.redDays} Loss Days</span>
            </span>
          </div>

          {/* Winning Streak */}
          <div className="px-3 py-1.5 rounded-xl bg-dark-900/90 border border-amber-500/30 flex items-center space-x-1.5 text-amber-300">
            <Flame className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span className="text-slate-400 text-[10px] uppercase">Best Streak:</span>
            <span className="font-bold">{stats.maxStreak} Days</span>
          </div>

        </div>

      </div>

      {/* Heatmap Grid Container */}
      <div className="overflow-x-auto pb-2 scrollbar-thin">
        <div className="min-w-[800px]">
          
          {/* Day Rows Container */}
          <div className="flex space-x-1">
            
            {/* Weekday labels */}
            <div className="flex flex-col justify-between text-[9px] font-mono text-slate-500 pr-2 py-0.5 select-none">
              <span>Sun</span>
              <span>Tue</span>
              <span>Thu</span>
              <span>Sat</span>
            </div>

            {/* Weeks Columns */}
            {weeks.map((week, wIndex) => (
              <div key={wIndex} className="flex flex-col space-y-1">
                {week.map((day) => {
                  return (
                    <div
                      key={day.dateStr}
                      onMouseEnter={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setHoveredDay({
                          dateStr: day.dateStr,
                          summary: dailyMap[day.dateStr],
                          x: rect.left + rect.width / 2,
                          y: rect.top - 8,
                        });
                      }}
                      onMouseLeave={() => setHoveredDay(null)}
                      className={`w-3.5 h-3.5 rounded-[3px] transition-all duration-200 cursor-pointer ${getCellColor(
                        day.dateStr
                      )}`}
                    />
                  );
                })}
              </div>
            ))}

          </div>

          {/* Legend */}
          <div className="flex items-center justify-between pt-3 mt-2 border-t border-white/5 font-mono text-[10px] text-slate-400">
            <div className="flex items-center space-x-1.5">
              <span>Less Profit</span>
              <div className="flex items-center space-x-1">
                <span className="w-3 h-3 rounded-[2px] bg-[#151226]/60 border border-white/5"></span>
                <span className="w-3 h-3 rounded-[2px] bg-emerald-800"></span>
                <span className="w-3 h-3 rounded-[2px] bg-emerald-600"></span>
                <span className="w-3 h-3 rounded-[2px] bg-emerald-500"></span>
                <span className="w-3 h-3 rounded-[2px] bg-emerald-400"></span>
              </div>
              <span className="ml-1">More Profit</span>
            </div>

            <div className="flex items-center space-x-2 text-slate-400">
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-rose-700"></span>
                <span>Loss Day</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-500"></span>
                <span>Profitable Day</span>
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Floating Hover Tooltip */}
      {hoveredDay && (
        <div 
          className="fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-full px-3 py-2 rounded-xl bg-[#090714]/95 border border-purple-500/40 shadow-2xl backdrop-blur-xl font-mono text-xs text-white"
          style={{
            left: `${hoveredDay.x}px`,
            top: `${hoveredDay.y}px`,
          }}
        >
          <div className="font-bold text-slate-200 mb-0.5">
            {new Date(hoveredDay.dateStr).toLocaleDateString(undefined, {
              weekday: 'short',
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </div>
          {hoveredDay.summary && hoveredDay.summary.tradeCount > 0 ? (
            <div className="space-y-0.5 text-[11px]">
              <div className="flex justify-between space-x-3">
                <span className="text-slate-400">Net PnL:</span>
                <span className={`font-bold ${hoveredDay.summary.profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {hoveredDay.summary.profit >= 0 ? '+' : ''}${hoveredDay.summary.profit.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between space-x-3 text-slate-300">
                <span className="text-slate-400">Activity:</span>
                <span>{hoveredDay.summary.tradeCount} Trades ({hoveredDay.summary.wins}W • {hoveredDay.summary.losses}L)</span>
              </div>
              <div className="flex justify-between space-x-3 text-slate-300">
                <span className="text-slate-400">Win Rate:</span>
                <span className="text-emerald-400 font-semibold">{hoveredDay.summary.winRate.toFixed(1)}%</span>
              </div>
            </div>
          ) : (
            <span className="text-[11px] text-slate-500 italic">No trades executed on this date</span>
          )}
        </div>
      )}

    </div>
  );
};
