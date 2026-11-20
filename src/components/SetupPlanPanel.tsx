import React, { useState } from 'react';
import { 
  Sliders, 
  DollarSign, 
  Percent, 
  HelpCircle, 
  Play, 
  RotateCcw, 
  ShieldCheck, 
  Settings2,
  Lock,
  Sparkles
} from 'lucide-react';
import { SessionConfig, TradeMode, SessionState } from '../types';
import { playClickSound } from '../utils/soundEffects';

interface SetupPlanPanelProps {
  currentConfig: SessionConfig;
  sessionState: SessionState;
  onStartSession: (newConfig: SessionConfig) => void;
  onResetSession: () => void;
}

export const SetupPlanPanel: React.FC<SetupPlanPanelProps> = ({
  currentConfig,
  sessionState,
  onStartSession,
  onResetSession,
}) => {
  const [bankroll, setBankroll] = useState(currentConfig.bankroll);
  const [payout, setPayout] = useState(currentConfig.payout);
  const [trades, setTrades] = useState(currentConfig.trades);
  const [targetProfit, setTargetProfit] = useState(currentConfig.targetProfit);
  const [targetType, setTargetType] = useState<'DOLLAR' | 'PERCENT'>(currentConfig.targetType);
  const [reqWins, setReqWins] = useState(currentConfig.reqWins);
  const [stopLoss, setStopLoss] = useState(currentConfig.stopLoss);
  const [mode, setMode] = useState<TradeMode>(currentConfig.mode);

  const isSessionActive = sessionState.sessionStatus === 'ACTIVE' && sessionState.totalTradesUsed > 0;

  // Calculate live dollar and percentage equivalent
  const calculatedDollarTarget = targetType === 'PERCENT'
    ? (targetProfit / 100) * bankroll
    : targetProfit;
  
  const calculatedPercentTarget = bankroll > 0
    ? (calculatedDollarTarget / bankroll) * 100
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playClickSound();
    onStartSession({
      bankroll: Number(bankroll) || 100,
      payout: Number(payout) || 1.85,
      trades: Number(trades) || 12,
      targetProfit: Number(targetProfit) || 10,
      targetType,
      reqWins: Number(reqWins) || 4,
      stopLoss: Number(stopLoss) || 0,
      mode,
    });
  };

  return (
    <div className="glass-panel p-6 rounded-3xl border border-purple-500/20 relative overflow-hidden mb-8">
      {/* Glow highlight */}
      <div className="absolute top-0 left-0 w-48 h-48 bg-purple-600/10 rounded-full blur-2xl pointer-events-none"></div>

      <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/5">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-slate-100 tracking-wide">
              TERMINAL CONFIGURATION
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Institutional Risk Engine & Target Model Setup
            </p>
          </div>
        </div>

        {isSessionActive && (
          <div className="flex items-center space-x-1 px-3 py-1 rounded-full bg-purple-950/60 border border-purple-500/30 text-purple-300 text-xs font-mono">
            <Lock className="w-3 h-3 text-purple-400" />
            <span>Config Locked During Active Run</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Row 1: Bankroll & Payout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Bankroll */}
          <div>
            <label className="flex items-center justify-between text-xs font-mono text-slate-300 mb-1.5">
              <span className="flex items-center space-x-1">
                <span>Bankroll ($)</span>
                <span title="Initial account balance for this trading session">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300" />
                </span>
              </span>
              <span className="text-slate-500">Starting Capital</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-slate-400 text-sm">
                $
              </span>
              <input
                type="number"
                step="any"
                min="1"
                disabled={isSessionActive}
                value={bankroll}
                onChange={(e) => setBankroll(Number(e.target.value))}
                className="w-full bg-dark-950/90 pl-8 pr-4 py-2.5 rounded-xl border border-white/10 font-mono text-sm text-white focus:border-purple-400 focus:shadow-glow-violet outline-none disabled:opacity-50"
                required
              />
            </div>
          </div>

          {/* Payout */}
          <div>
            <label className="flex items-center justify-between text-xs font-mono text-slate-300 mb-1.5">
              <span className="flex items-center space-x-1">
                <span>Payout Ratio</span>
                <span title="Broker return multiplier (e.g. 1.85 for 85% profit return)">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300" />
                </span>
              </span>
              <span className="text-slate-500">BEP: {((1 / (payout || 1.85)) * 100).toFixed(1)}%</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="1.05"
              max="3.00"
              disabled={isSessionActive}
              value={payout}
              onChange={(e) => setPayout(Number(e.target.value))}
              className="w-full bg-dark-950/90 px-4 py-2.5 rounded-xl border border-white/10 font-mono text-sm text-white focus:border-purple-400 focus:shadow-glow-violet outline-none disabled:opacity-50"
              required
            />
          </div>

        </div>

        {/* Row 2: Target Profit with $ / % Toggle */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-slate-300 mb-1.5">
              <span className="flex items-center space-x-1">
                <span>Target Profit</span>
                <span title="Session profit milestone at which trading automatically concludes">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300" />
                </span>
              </span>

              {/* $ / % toggle buttons */}
              <div className="flex items-center p-0.5 rounded-lg bg-dark-900 border border-white/10">
                <button
                  type="button"
                  disabled={isSessionActive}
                  onClick={() => {
                    playClickSound();
                    setTargetType('DOLLAR');
                  }}
                  className={`flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-mono font-medium transition-all ${
                    targetType === 'DOLLAR'
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <DollarSign className="w-3 h-3" />
                  <span>$</span>
                </button>
                <button
                  type="button"
                  disabled={isSessionActive}
                  onClick={() => {
                    playClickSound();
                    setTargetType('PERCENT');
                  }}
                  className={`flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-mono font-medium transition-all ${
                    targetType === 'PERCENT'
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Percent className="w-3 h-3" />
                  <span>%</span>
                </button>
              </div>
            </div>

            <input
              type="number"
              step="any"
              min="0.1"
              disabled={isSessionActive}
              value={targetProfit}
              onChange={(e) => setTargetProfit(Number(e.target.value))}
              className="w-full bg-dark-950/90 px-4 py-2.5 rounded-xl border border-white/10 font-mono text-sm text-white focus:border-purple-400 focus:shadow-glow-violet outline-none disabled:opacity-50"
              required
            />
            <div className="text-[11px] text-purple-400 font-mono mt-1">
              = ${calculatedDollarTarget.toFixed(2)} ({calculatedPercentTarget.toFixed(1)}% of bankroll)
            </div>
          </div>

          {/* Required Wins */}
          <div>
            <label className="flex items-center justify-between text-xs font-mono text-slate-300 mb-1.5">
              <span className="flex items-center space-x-1">
                <span>Required Wins</span>
                <span title="Total winning trades needed to complete the session target">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300" />
                </span>
              </span>
              <span className="text-slate-500">Wins Quota</span>
            </label>
            <input
              type="number"
              min="1"
              max="50"
              disabled={isSessionActive}
              value={reqWins}
              onChange={(e) => setReqWins(Number(e.target.value))}
              className="w-full bg-dark-950/90 px-4 py-2.5 rounded-xl border border-white/10 font-mono text-sm text-white focus:border-purple-400 focus:shadow-glow-violet outline-none disabled:opacity-50"
              required
            />
            <div className="text-[11px] text-slate-500 font-mono mt-1">
              Target per win: ${(calculatedDollarTarget / Math.max(1, reqWins)).toFixed(2)}
            </div>
          </div>

        </div>

        {/* Row 3: Trades Count & Stop Loss */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Maximum Trades */}
          <div>
            <label className="flex items-center justify-between text-xs font-mono text-slate-300 mb-1.5">
              <span className="flex items-center space-x-1">
                <span>Maximum Trades</span>
                <span title="Total allowed trades in this session before auto-stopping">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300" />
                </span>
              </span>
              <span className="text-slate-500">Trade Ceiling</span>
            </label>
            <input
              type="number"
              min="1"
              max="100"
              disabled={isSessionActive}
              value={trades}
              onChange={(e) => setTrades(Number(e.target.value))}
              className="w-full bg-dark-950/90 px-4 py-2.5 rounded-xl border border-white/10 font-mono text-sm text-white focus:border-purple-400 focus:shadow-glow-violet outline-none disabled:opacity-50"
              required
            />
          </div>

          {/* Stop Loss */}
          <div>
            <label className="flex items-center justify-between text-xs font-mono text-slate-300 mb-1.5">
              <span className="flex items-center space-x-1">
                <span>Stop Loss ($)</span>
                <span title="Threshold loss in dollars to immediately halt session (0 = entire bankroll limit)">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300" />
                </span>
              </span>
              <span className="text-slate-500">{stopLoss > 0 ? `Max -$${stopLoss}` : 'Zero Equity'}</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-slate-400 text-sm">
                $
              </span>
              <input
                type="number"
                step="any"
                min="0"
                disabled={isSessionActive}
                value={stopLoss}
                onChange={(e) => setStopLoss(Number(e.target.value))}
                className="w-full bg-dark-950/90 pl-8 pr-4 py-2.5 rounded-xl border border-white/10 font-mono text-sm text-white focus:border-purple-400 focus:shadow-glow-violet outline-none disabled:opacity-50"
                required
              />
            </div>
          </div>

        </div>

        {/* Row 4: Mode selector dropdown */}
        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1.5">
            Initial Staking Mode Algorithm
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'SAFE' as TradeMode, label: 'SAFE (×0.7)' },
              { id: 'RUSH' as TradeMode, label: 'RUSH (×1.5)' },
              { id: 'TARGET_WIN1' as TradeMode, label: 'TARGET WIN1' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  setMode(m.id);
                }}
                className={`py-2 px-3 rounded-xl font-mono text-xs font-semibold border transition-all ${
                  mode === m.id
                    ? 'bg-purple-600/30 border-purple-400 text-purple-200 shadow-glow-violet'
                    : 'bg-dark-950/60 border-white/5 text-slate-400 hover:text-slate-200 hover:border-white/20'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Buttons: Start Session & Reset */}
        <div className="flex items-center space-x-3 pt-3">
          <button
            type="submit"
            className="flex-1 py-3 px-5 rounded-xl font-display font-bold text-sm tracking-wide bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-glow-violet border border-purple-400/40 flex items-center justify-center space-x-2 transition-all hover:scale-[1.01] active:scale-[0.98]"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>{isSessionActive ? 'RESTART SESSION' : 'START SESSION'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound();
              onResetSession();
            }}
            className="py-3 px-4 rounded-xl font-mono text-xs font-semibold bg-dark-900 hover:bg-dark-850 border border-white/10 text-slate-300 hover:text-white flex items-center space-x-1.5 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Default</span>
          </button>
        </div>

      </form>
    </div>
  );
};
