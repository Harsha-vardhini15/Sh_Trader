import React, { useState, useEffect } from 'react';
import { 
  Volume2, 
  VolumeX, 
  BookOpen, 
  RotateCcw, 
  BarChart3, 
  HelpCircle,
  Trophy,
  ShieldAlert,
  X,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { TradeMode, TradeResult, TradeRecord, SessionState, SessionConfig, TradingStrategy, TRADING_STRATEGIES } from './types';
import { 
  calculateNextStake, 
  executeTrade, 
  undoLastTrade, 
  resolveTargetProfit 
} from './engine/stakingEngine';
import { 
  playClickSound, 
  playWinSound, 
  playLossSound, 
  playUndoSound, 
  playVictoryFanfare, 
  setSoundMuted, 
  getSoundMuted 
} from './utils/soundEffects';
import { VisualAnalytics } from './components/VisualAnalytics';
import { DedicatedHistoryModal } from './components/DedicatedHistoryModal';
import { TradeNoteModal } from './components/TradeNoteModal';
import { LeetCodeHeatmap } from './components/LeetCodeHeatmap';
import { FormulaGuideModal } from './components/FormulaGuideModal';
import { LoginGateway } from './components/LoginGateway';
import { CinematicIntroOverlay } from './components/CinematicIntroOverlay';
import { AudioSettingsModal } from './components/AudioSettingsModal';
import { TerminalAlertModal, AlertModalType } from './components/TerminalAlertModal';
import { TerminalToast, ToastMessage, ToastType } from './components/TerminalToast';
import { saveTradeRecord, updateTradeNote, fetchAllTrades, deleteTradeRecord } from './services/supabaseService';
import { 
  playWinAudio, 
  playLossAudio, 
  playNotificationAudio, 
  playTargetAchievedAudio, 
  playSessionEndedAudio, 
  playClickAudio, 
  voiceAnnouncements,
  getAudioSettings 
} from './utils/audioSystem';

export const App: React.FC = () => {
  // Gatekeeping Authentication & Intro State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [showIntro, setShowIntro] = useState<boolean>(false);
  const [showAudioSettings, setShowAudioSettings] = useState<boolean>(false);

  // Input fields state (matching exact original fields)
  const [bankrollInput, setBankrollInput] = useState<number>(100);
  const [payoutInput, setPayoutInput] = useState<number>(1.85);
  const [tradesInput, setTradesInput] = useState<number>(12);
  const [targetInput, setTargetInput] = useState<number>(10);
  const [targetMode, setTargetMode] = useState<'dollar' | 'percent'>('dollar');
  const [reqWinsInput, setReqWinsInput] = useState<number>(4);
  const [stopLossInput, setStopLossInput] = useState<number>(0);
  const [modeInput, setModeInput] = useState<TradeMode>('SAFE');
  const [strategyInput, setStrategyInput] = useState<TradingStrategy>('QXB FLOKI ZX');

  // Active Session Engine state
  const [bankroll, setBankroll] = useState<number>(100);
  const [payout, setPayout] = useState<number>(1.85);
  const [totalTrades, setTotalTrades] = useState<number>(12);
  const [targetDollar, setTargetDollar] = useState<number>(10);
  const [reqWins, setReqWins] = useState<number>(4);
  const [stopLossAmount, setStopLossAmount] = useState<number>(0);
  const [activeMode, setActiveMode] = useState<TradeMode>('SAFE');
  const [activeStrategy, setActiveStrategy] = useState<TradingStrategy>('QXB FLOKI ZX');

  const [profit, setProfit] = useState<number>(0);
  const [wins, setWins] = useState<number>(0);
  const [losses, setLosses] = useState<number>(0);
  const [used, setUsed] = useState<number>(0);
  const [history, setHistory] = useState<TradeRecord[]>([]);
  const [allHistoricalTrades, setAllHistoricalTrades] = useState<TradeRecord[]>([]);
  const [activeTradeForNote, setActiveTradeForNote] = useState<TradeRecord | null>(null);
  const [showNoteModal, setShowNoteModal] = useState<boolean>(false);
  const [sessionEnded, setSessionEnded] = useState<boolean>(false);

  // Load all historical trades from dual storage (LocalStorage + Supabase) on initial load
  useEffect(() => {
    fetchAllTrades().then((loaded) => {
      setAllHistoricalTrades(loaded);
    });
  }, []);

  // Save Trade Note callback
  const handleSaveTradeNote = async (tradeId: string, note: string) => {
    await updateTradeNote(tradeId, note);
    setHistory((prev) => prev.map((t) => (t.id === tradeId ? { ...t, note } : t)));
    setAllHistoricalTrades((prev) => prev.map((t) => (t.id === tradeId ? { ...t, note } : t)));
    showToast('Trade note recorded successfully!', 'success');
  };

  // Editable Amount field
  const [amountVal, setAmountVal] = useState<string>('3');

  // Modals state
  const [alertModalState, setAlertModalState] = useState<{
    isOpen: boolean;
    type: AlertModalType;
  }>({
    isOpen: false,
    type: 'REQUIRED_WINS',
  });
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (message: string, type: ToastType = 'warning') => {
    setToast({
      id: String(Date.now()),
      type,
      message,
      duration: 3500,
    });
  };

  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const [showFormulasModal, setShowFormulasModal] = useState<boolean>(false);
  const [showAnalyticsDrawer, setShowAnalyticsDrawer] = useState<boolean>(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [muted, setMuted] = useState<boolean>(getSoundMuted());

  // Sound toggle
  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) playClickSound();
  };

  // Target Equivalent display text
  const getTargetEquivalent = () => {
    const b = Number(bankrollInput) || 100;
    const t = Number(targetInput) || 0;
    if (targetMode === 'percent') {
      return `= $${((t / 100) * b).toFixed(2)} (of $${b.toFixed(2)} bankroll)`;
    } else {
      const pct = b > 0 ? (t / b) * 100 : 0;
      return `= ${pct.toFixed(1)}% of bankroll`;
    }
  };

  // Calculate Next Stake adhering strictly to preserved engine
  const computeNextStake = (
    currentProfit: number,
    currentWins: number,
    currentLosses: number,
    targetAmt: number,
    rWins: number,
    pRatio: number,
    mMode: TradeMode,
    bBalance: number
  ): number => {
    return calculateNextStake({
      target: targetAmt,
      profit: currentProfit,
      reqWins: rWins,
      wins: currentWins,
      losses: currentLosses,
      payout: pRatio,
      mode: mMode,
      currentBalance: bBalance,
    });
  };

  // Start Session (matching original function start())
  const handleStart = () => {
    playClickAudio();
    voiceAnnouncements.sessionStarted();
    const b = Number(bankrollInput) || 100;
    const p = Number(payoutInput) || 1.85;
    const tr = parseInt(String(tradesInput), 10) || 12;
    const rw = parseInt(String(reqWinsInput), 10) || 4;
    const sl = Math.max(0, Number(stopLossInput) || 0);

    let tDollar = Number(targetInput) || 10;
    if (targetMode === 'percent') {
      tDollar = (tDollar / 100) * b;
    }

    if (tDollar <= 0) { showToast('Target profit must be > 0', 'warning'); return; }
    if (b <= 0) { showToast('Bankroll must be > 0', 'warning'); return; }
    if (rw <= 0) { showToast('Required wins must be at least 1', 'warning'); return; }
    if (tr <= 0) { showToast('Total trades must be at least 1', 'warning'); return; }

    setBankroll(b);
    setPayout(p);
    setTotalTrades(tr);
    setTargetDollar(tDollar);
    setReqWins(rw);
    setStopLossAmount(sl);
    setActiveMode(modeInput);
    setActiveStrategy(strategyInput);

    setProfit(0);
    setWins(0);
    setLosses(0);
    setUsed(0);
    setHistory([]);
    setSessionEnded(false);

    // Initial recommended stake
    const next = computeNextStake(0, 0, 0, tDollar, rw, p, modeInput, b);
    setAmountVal(String(next));
  };

  // Reset Session (matching original function resetSession())
  const handleReset = () => {
    playClickAudio();
    setProfit(0);
    setWins(0);
    setLosses(0);
    setUsed(0);
    setHistory([]);
    setSessionEnded(false);
    const next = computeNextStake(0, 0, 0, targetDollar, reqWins, payout, activeMode, bankroll);
    setAmountVal(String(next));
  };

  // Mode Dropdown Change
  const handleModeChange = (newMode: TradeMode) => {
    playNotificationAudio();
    voiceAnnouncements.newRecommendation();
    setModeInput(newMode);
    setActiveMode(newMode);
    const currentBalance = bankroll + profit;
    const next = computeNextStake(profit, wins, losses, targetDollar, reqWins, payout, newMode, currentBalance);
    setAmountVal(String(next));
  };

  // Check ending conditions (matching original checkEndConditions())
  const evaluateEnd = (newProfit: number, newWins: number, newUsed: number) => {
    if (stopLossAmount > 0 && newProfit <= -stopLossAmount) {
      setTimeout(() => {
        playLossAudio();
        voiceAnnouncements.stopLossReached();
        setAlertModalState({ isOpen: true, type: 'STOP_LOSS' });
      }, 150);
      setSessionEnded(true);
      return;
    }
    if (newProfit >= targetDollar) {
      setTimeout(() => {
        playTargetAchievedAudio();
        voiceAnnouncements.targetAchieved();
        setAlertModalState({ isOpen: true, type: 'TARGET_ACHIEVED' });
      }, 150);
      setSessionEnded(true);
      return;
    }
    if (newWins >= reqWins) {
      setTimeout(() => {
        if (newProfit >= targetDollar) {
          playTargetAchievedAudio();
          voiceAnnouncements.targetAchieved();
          setAlertModalState({ isOpen: true, type: 'TARGET_ACHIEVED' });
        } else {
          playSessionEndedAudio();
          voiceAnnouncements.sessionCompleted();
          setAlertModalState({ isOpen: true, type: 'REQUIRED_WINS' });
        }
      }, 150);
      setSessionEnded(true);
      return;
    }
    if (newUsed >= totalTrades) {
      setTimeout(() => {
        if (newProfit >= targetDollar) {
          playTargetAchievedAudio();
          voiceAnnouncements.targetAchieved();
          setAlertModalState({ isOpen: true, type: 'TARGET_ACHIEVED' });
        } else {
          playSessionEndedAudio();
          voiceAnnouncements.sessionCompleted();
          setAlertModalState({ isOpen: true, type: 'TRADES_LIMIT' });
        }
      }, 150);
      setSessionEnded(true);
      return;
    }
  };

  // Process Trade (WIN / LOSS)
  const processTrade = (isWin: boolean) => {
    if (sessionEnded) {
      showToast('Session ended. Please reset or start a new session.', 'warning');
      return;
    }
    if (used >= totalTrades) {
      showToast('All trades used.', 'warning');
      setSessionEnded(true);
      return;
    }

    const amt = parseInt(amountVal, 10) || 1;
    const boundedAmt = Math.max(1, Math.min(amt, Math.floor(bankroll + profit)));
    const balanceBefore = bankroll + profit;

    let profitDelta = 0;
    let newProfit = profit;
    let newWins = wins;
    let newLosses = losses;

    if (isWin) {
      playWinAudio();
      profitDelta = boundedAmt * (payout - 1);
      newProfit = profit + profitDelta;
      newWins = wins + 1;
    } else {
      playLossAudio();
      profitDelta = -boundedAmt;
      newProfit = profit - boundedAmt;
      newLosses = losses + 1;
    }

    const newUsed = used + 1;
    const balanceAfter = bankroll + newProfit;

    const now = new Date();
    const formattedDate = now.toISOString().split('T')[0];
    const formattedTime = now.toTimeString().split(' ')[0];

    const record: TradeRecord = {
      id: `trade-${newUsed}-${Date.now()}`,
      tradeNumber: newUsed,
      stake: boundedAmt,
      result: isWin ? 'WIN' : 'LOSS',
      profitChange: profitDelta,
      profitAfter: newProfit,
      balanceBefore,
      balanceAfter,
      mode: activeMode,
      strategy: activeStrategy,
      note: '',
      timestamp: Date.now(),
      formattedDate,
      formattedTime,
      winsAfter: newWins,
      lossesAfter: newLosses,
      remainingWinsAfter: Math.max(0, reqWins - newWins),
      remainingProfitAfter: Math.max(0, targetDollar - newProfit),
    };

    setProfit(newProfit);
    setWins(newWins);
    setLosses(newLosses);
    setUsed(newUsed);
    setHistory((prev) => [record, ...prev]);
    setAllHistoricalTrades((prev) => [record, ...prev]);

    // Save to LocalStorage + Supabase Backend
    saveTradeRecord(record);

    // Prompt quick note taking modal for this trade
    setActiveTradeForNote(record);
    setShowNoteModal(true);

    // Update next stake
    const nextStake = computeNextStake(
      newProfit,
      newWins,
      newLosses,
      targetDollar,
      reqWins,
      payout,
      activeMode,
      balanceAfter
    );
    setAmountVal(String(nextStake));

    evaluateEnd(newProfit, newWins, newUsed);
  };

  // Undo Last Trade (matching original function undoLastTrade())
  const handleUndo = () => {
    if (!history.length) {
      showToast('Nothing to undo.', 'info');
      return;
    }
    if (sessionEnded) {
      showToast('Session already ended. Cannot undo.', 'warning');
      return;
    }
    playUndoSound();

    const [last, ...rest] = history;
    // Remove from local and Supabase storage
    deleteTradeRecord(last.id);
    setAllHistoricalTrades((prev) => prev.filter((t) => t.id !== last.id));

    const newUsed = Math.max(0, used - 1);
    let newWins = wins;
    let newLosses = losses;

    if (last.result === 'WIN') {
      newWins = Math.max(0, wins - 1);
    } else {
      newLosses = Math.max(0, losses - 1);
    }

    const newBalance = last.balanceBefore;
    const newProfit = newBalance - bankroll;

    setProfit(newProfit);
    setWins(newWins);
    setLosses(newLosses);
    setUsed(newUsed);
    setHistory(rest);
    setSessionEnded(false);

    const nextStake = computeNextStake(
      newProfit,
      newWins,
      newLosses,
      targetDollar,
      reqWins,
      payout,
      activeMode,
      newBalance
    );
    setAmountVal(String(nextStake));
  };

  // Leaderboard percentage calculation
  const profitPct = targetDollar > 0 ? (profit / targetDollar) * 100 : 0;
  const clampedProfitPct = Math.min(100, Math.max(0, profitPct));
  const winsPct = reqWins > 0 ? Math.min(100, (wins / reqWins) * 100) : 0;

  // External Links
  const openQuotex = () => {
    playClickSound();
    window.open('https://market-qx.trade/sign-up/?lid=568861', '_blank');
  };
  const openSupport = () => {
    playClickSound();
    window.open('https://t.me/vip_signal_quotex', '_blank');
  };

  // Recharts Session State wrapper for Analytics Drawer
  const fullSessionState: SessionState = {
    config: {
      bankroll,
      payout,
      trades: totalTrades,
      targetProfit: targetDollar,
      targetType: 'DOLLAR',
      reqWins,
      stopLoss: stopLossAmount,
      mode: activeMode,
    },
    initialCapital: bankroll,
    currentBalance: bankroll + profit,
    profit,
    wins,
    losses,
    totalTradesUsed: used,
    history,
    recommendedStake: parseInt(amountVal, 10) || 1,
    manualStake: null,
    sessionStatus: sessionEnded ? (profit >= targetDollar ? 'TARGET_ACHIEVED' : 'STOP_LOSS_REACHED') : 'ACTIVE',
    startTime: null,
    endTime: null,
  };

  // If not authenticated, require password gateway access first
  if (!isAuthenticated) {
    return (
      <LoginGateway 
        onAuthenticated={() => {
          setIsAuthenticated(true);
          setShowIntro(true);
        }} 
      />
    );
  }

  return (
    <div className="relative min-h-screen bg-[#07060b] text-white flex flex-col font-sans selection:bg-purple-600 selection:text-white overflow-x-hidden">
      
      {/* 8-10s Cinematic Brand Intro Overlay */}
      {showIntro && (
        <CinematicIntroOverlay onFinished={() => setShowIntro(false)} />
      )}

      {/* Background Watermark Emblem & Cyber Grid */}
      <div className="fixed inset-0 bg-cyber-grid opacity-35 pointer-events-none z-0"></div>
      
      {/* Prominent High-Visibility Watermark Logo */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] sm:w-[700px] sm:h-[700px] lg:w-[860px] lg:h-[860px] opacity-65 select-none pointer-events-none z-0 flex items-center justify-center">
        <div className="absolute inset-0 bg-purple-600/30 rounded-full blur-3xl animate-pulse-subtle"></div>
        <img 
          src="/sh_trader_logo.jpg" 
          alt="SH TRADER Watermark" 
          className="w-full h-full object-contain filter drop-shadow-[0_0_100px_rgba(168,85,247,0.55)]"
        />
      </div>

      {/* Top Header */}
      <header className="relative z-10 pt-4 pb-2 text-center px-4">
        <div className="flex items-center justify-between max-w-[1140px] mx-auto mb-1">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-2.5">
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl blur-sm opacity-70 group-hover:opacity-100 transition duration-300"></div>
              <div className="relative h-11 w-11 rounded-xl bg-black border border-purple-500/50 flex items-center justify-center overflow-hidden shadow-glow-violet">
                <img 
                  src="/sh_trader_logo.jpg" 
                  alt="SH TRADER Logo" 
                  className="w-full h-full object-cover scale-105" 
                />
              </div>
            </div>
            <div className="flex flex-col text-left">
              <span className="font-display font-extrabold text-sm sm:text-base tracking-wide text-white leading-tight">
                SH TRADER
              </span>
              <span className="text-[10px] font-mono font-semibold tracking-wider text-purple-400 uppercase">
                TERMINAL PRO
              </span>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                playClickSound();
                setShowAnalyticsDrawer(!showAnalyticsDrawer);
              }}
              className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-dark-900 border border-white/10 text-xs font-mono text-purple-300 hover:text-white transition-colors"
              title="Toggle Visual Analytics"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Analytics</span>
            </button>

            <button
              onClick={() => {
                playClickSound();
                setShowFormulasModal(true);
              }}
              className="p-1.5 rounded-lg bg-dark-900 border border-white/10 text-slate-300 hover:text-purple-300 transition-colors"
              title="Formula Specs & Break-Even"
            >
              <BookOpen className="w-3.5 h-3.5" />
            </button>

            {/* Audio Settings & Volume Modal Button */}
            <button
              onClick={() => {
                playClickSound();
                setShowAudioSettings(true);
              }}
              className="p-1.5 rounded-lg bg-dark-900 border border-white/10 text-slate-300 hover:text-purple-300 transition-colors"
              title="Audio Identity & Volume Settings"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5 text-slate-500" /> : <Volume2 className="w-3.5 h-3.5 text-purple-400" />}
            </button>
          </div>
        </div>

        {/* Animated Gradient Title */}
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight bg-gradient-to-r from-emerald-400 via-blue-400 via-purple-400 to-amber-300 bg-clip-text text-transparent animate-glow-sweep bg-[length:300%_auto]">
          SH TRADER
        </h1>
        <div className="text-xs sm:text-sm text-emerald-400 font-semibold tracking-wide mt-0.5">
          💰 Smart Money Management Plan
        </div>
      </header>

      {/* Main Container with 3 Cards */}
      <main className="relative z-10 max-w-[1140px] w-full mx-auto px-4 py-3 flex-1">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
          
          {/* ======================================================== */}
          {/* CARD 1: SETUP PLAN */}
          {/* ======================================================== */}
          <div className="glass-panel p-5 rounded-2xl border border-purple-500/20 shadow-2xl relative">
            <h3 className="font-display font-bold text-base text-white flex items-center space-x-2 mb-1">
              <span>⚙️ Setup Plan</span>
            </h3>
            <p className="text-xs text-emerald-400 font-semibold mb-0.5">
              Smart Money Management Plan by SH TRADER
            </p>
            <p className="text-[11px] text-slate-400 mb-3">
              Trade Smart & Protect Your Capital, Grow Your Profits.
            </p>

            <div className="space-y-2.5 text-xs font-mono">
              
              {/* Bankroll */}
              <div>
                <label className="flex items-center justify-between text-slate-300 mb-1">
                  <span className="flex items-center space-x-1">
                    <span>Bankroll $</span>
                    <span 
                      className="cursor-pointer text-slate-500 hover:text-slate-300"
                      title="Total starting account balance"
                    >
                      ⓘ
                    </span>
                  </span>
                </label>
                <input
                  type="number"
                  step="any"
                  value={bankrollInput}
                  onChange={(e) => setBankrollInput(Number(e.target.value))}
                  className="w-full input-luminous px-3 py-2 rounded-xl font-mono text-sm text-white"
                />
              </div>

              {/* Payout */}
              <div>
                <label className="flex items-center justify-between text-slate-300 mb-1">
                  <span className="flex items-center space-x-1">
                    <span>Payout</span>
                    <span 
                      className="cursor-pointer text-slate-500 hover:text-slate-300"
                      title="Assets percentage e.g. 1.85 = 85% profit return"
                    >
                      ⓘ
                    </span>
                  </span>
                  <span className="text-[10px] text-purple-400">BEP: {((1 / (payoutInput || 1.85)) * 100).toFixed(1)}%</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={payoutInput}
                  onChange={(e) => setPayoutInput(Number(e.target.value))}
                  className="w-full input-luminous px-3 py-2 rounded-xl font-mono text-sm text-white"
                />
              </div>

              {/* Trades */}
              <div>
                <label className="flex items-center space-x-1 text-slate-300 mb-1">
                  <span>Trades</span>
                  <span className="cursor-pointer text-slate-500 hover:text-slate-300" title="Total trades in session">
                    ⓘ
                  </span>
                </label>
                <input
                  type="number"
                  value={tradesInput}
                  onChange={(e) => setTradesInput(Number(e.target.value))}
                  className="w-full input-luminous px-3 py-2 rounded-xl font-mono text-sm text-white"
                />
              </div>

              {/* Target Profit with Toggle */}
              <div>
                <div className="flex items-center justify-between text-slate-300 mb-1">
                  <span className="flex items-center space-x-1">
                    <span>Target Profit</span>
                    <span className="cursor-pointer text-slate-500 hover:text-slate-300" title="Set profit goal – dollar or %">
                      ⓘ
                    </span>
                  </span>

                  {/* $ / % Toggle Pill */}
                  <div className="flex items-center rounded-full bg-[#110e1c] border border-slate-700/80 p-0.5 shadow-inner">
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setTargetMode('dollar');
                      }}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-all ${
                        targetMode === 'dollar' ? 'bg-emerald-500 text-white shadow-glow-emerald' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      💰 $
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setTargetMode('percent');
                      }}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-all ${
                        targetMode === 'percent' ? 'bg-emerald-500 text-white shadow-glow-emerald' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      📊 %
                    </button>
                  </div>
                </div>

                <input
                  type="number"
                  step="any"
                  value={targetInput}
                  onChange={(e) => setTargetInput(Number(e.target.value))}
                  className="w-full input-luminous px-3 py-2 rounded-xl font-mono text-sm text-white"
                />
                <div className="text-[11px] text-slate-400 font-mono mt-1 min-h-[16px]">
                  {getTargetEquivalent()}
                </div>
              </div>

              {/* Required Wins */}
              <div>
                <label className="flex items-center space-x-1 text-slate-300 mb-1">
                  <span>Required Wins</span>
                  <span className="cursor-pointer text-slate-500 hover:text-slate-300" title="Wins needed">
                    ⓘ
                  </span>
                </label>
                <input
                  type="number"
                  value={reqWinsInput}
                  onChange={(e) => setReqWinsInput(Number(e.target.value))}
                  className="w-full input-luminous px-3 py-2 rounded-xl font-mono text-sm text-white"
                />
              </div>

              {/* Stop Loss */}
              <div>
                <label className="flex items-center space-x-1 text-slate-300 mb-1">
                  <span>Stop Loss ($)</span>
                  <span className="cursor-pointer text-slate-500 hover:text-slate-300" title="Optional: max loss allowed. 0 = off">
                    ⓘ
                  </span>
                </label>
                <input
                  type="number"
                  step="any"
                  value={stopLossInput}
                  onChange={(e) => setStopLossInput(Number(e.target.value))}
                  className="w-full input-luminous px-3 py-2 rounded-xl font-mono text-sm text-white"
                  placeholder="Optional stop loss amount"
                />
                <div className="text-[11px] text-rose-400 font-mono mt-1 min-h-[16px]">
                  {stopLossInput > 0 ? `🔴 Active: session stops if loss reaches $${Number(stopLossInput).toFixed(2)}` : ''}
                </div>
              </div>

              {/* Mode Select Dropdown */}
              <div>
                <select
                  value={modeInput}
                  onChange={(e) => handleModeChange(e.target.value as TradeMode)}
                  className="w-full input-luminous px-3 py-2 rounded-xl font-mono text-sm text-white cursor-pointer"
                >
                  <option value="SAFE">🛡️ SAFE (×0.70)</option>
                  <option value="RUSH">⚡ RUSH (×1.50)</option>
                  <option value="TARGET_WIN1">💎 Target Win1 (MTG-1)</option>
                </select>
              </div>

              {/* Trading Strategy Selection (Card 1 Request) */}
              <div>
                <label className="flex items-center justify-between text-slate-300 mb-1">
                  <span className="flex items-center space-x-1">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    <span>Trading Strategy</span>
                  </span>
                  <span className="text-[10px] text-purple-400 font-mono font-semibold">Active Signal</span>
                </label>
                <select
                  value={strategyInput}
                  onChange={(e) => setStrategyInput(e.target.value as TradingStrategy)}
                  className="w-full input-luminous px-3 py-2 rounded-xl font-mono text-xs text-purple-200 cursor-pointer border border-purple-500/30 font-semibold"
                >
                  {TRADING_STRATEGIES.map((strat) => (
                    <option key={strat} value={strat} className="bg-[#0b0818] text-white">
                      ⚡ {strat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Buttons Row */}
              <div className="flex items-center space-x-2 pt-2">
                <button
                  type="button"
                  onClick={handleStart}
                  className="flex-[2] py-2.5 px-4 rounded-xl font-display font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg border border-blue-400/40 transition-all duration-200 active:scale-95 btn-glow-blue flex items-center justify-center space-x-1.5"
                >
                  <span>🚀 START SESSION</span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="flex-1 py-2.5 px-3 rounded-xl font-mono font-bold text-xs bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-500 hover:to-teal-600 text-white shadow-lg border border-teal-400/40 transition-all duration-200 active:scale-95 btn-glow-emerald flex items-center justify-center space-x-1"
                >
                  <span>🔄 Reset</span>
                </button>
              </div>

            </div>
          </div>

          {/* ======================================================== */}
          {/* CARD 2: TRADE EXECUTION COCKPIT */}
          {/* ======================================================== */}
          <div className="glass-panel p-5 rounded-2xl border border-purple-500/20 shadow-2xl relative">
            <h3 className="font-display font-bold text-base text-white mb-2">
              📈 Trade
            </h3>

            {/* Leaderboard Progress Bar */}
            <div className="relative w-full h-8 rounded-xl bg-[#110e1c] border border-slate-700 overflow-hidden mb-2">
              <div
                className={`h-full transition-all duration-500 rounded-xl ${
                  stopLossAmount > 0 && profit <= -stopLossAmount
                    ? 'bg-gradient-to-r from-red-700 to-rose-500'
                    : profitPct >= 100
                      ? 'bg-gradient-to-r from-emerald-600 via-emerald-400 to-yellow-400'
                      : profitPct >= 50
                        ? 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                        : 'bg-gradient-to-r from-emerald-700 to-emerald-500'
                }`}
                style={{ width: `${clampedProfitPct}%` }}
              ></div>
              <div className="absolute inset-0 flex items-center justify-center font-mono font-bold text-xs text-white drop-shadow-md select-none pointer-events-none">
                Profit: ${profit.toFixed(2)} / ${targetDollar.toFixed(2)} ({clampedProfitPct.toFixed(0)}%)
              </div>
            </div>

            {/* Trade Counter Info & Active Strategy Badge */}
            <div className="flex items-center justify-between font-mono text-xs text-slate-300 mb-3 px-1">
              <span>Trade #{used + 1} of {totalTrades}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 border border-purple-500/40 text-purple-300 shadow-glow-violet">
                ⚡ {activeStrategy}
              </span>
            </div>

            {/* Next Amount Input */}
            <div className="mb-3">
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                💰 SH MM Recommended Next Trade Amount (editable):
              </label>
              <input
                type="number"
                min="1"
                value={amountVal}
                onChange={(e) => setAmountVal(e.target.value)}
                className="w-full py-3.5 px-4 bg-[#090b14]/75 rounded-xl border-2 border-slate-700/80 hover:border-purple-400 focus:border-purple-400 font-mono text-3xl font-extrabold text-center text-white tracking-widest transition-all duration-300 hover:shadow-[0_0_25px_rgba(168,85,247,0.45)] focus:shadow-[0_0_35px_rgba(168,85,247,0.6)] outline-none"
              />
            </div>

            {/* Trade Action Buttons Row */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              {/* WIN */}
              <button
                type="button"
                onClick={() => processTrade(true)}
                disabled={sessionEnded}
                className="py-3 px-2 rounded-xl font-display font-extrabold text-sm tracking-wide bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white shadow-glow-emerald border border-emerald-300/40 active:scale-95 disabled:opacity-40 transition-all duration-200 btn-glow-emerald flex items-center justify-center space-x-1"
              >
                <span>✅ WIN</span>
              </button>

              {/* LOSS */}
              <button
                type="button"
                onClick={() => processTrade(false)}
                disabled={sessionEnded}
                className="py-3 px-2 rounded-xl font-display font-extrabold text-sm tracking-wide bg-gradient-to-r from-rose-600 to-crimson-bright hover:from-rose-500 hover:to-rose-400 text-white shadow-glow-crimson border border-rose-300/40 active:scale-95 disabled:opacity-40 transition-all duration-200 btn-glow-crimson flex items-center justify-center space-x-1"
              >
                <span>❌ LOSS</span>
              </button>

              {/* UNDO */}
              <button
                type="button"
                onClick={handleUndo}
                disabled={!history.length}
                className="py-3 px-2 rounded-xl font-display font-bold text-sm tracking-wide bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-white shadow-lg border border-amber-300/40 active:scale-95 disabled:opacity-30 transition-all duration-200 btn-glow-amber flex items-center justify-center space-x-1"
              >
                <span>↩️ Undo</span>
              </button>
            </div>

            {/* Wins Progress Bar */}
            <div className="w-full h-2.5 bg-[#110e1c] rounded-full overflow-hidden border border-slate-800 mb-1">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-emerald-300 rounded-full transition-all duration-400 shadow-glow-emerald"
                style={{ width: `${winsPct}%` }}
              ></div>
            </div>
            <div className="text-center text-[10px] font-mono text-slate-400">
              Wins Progress ({wins} / {reqWins})
            </div>

          </div>

          {/* ======================================================== */}
          {/* CARD 3: STATS */}
          {/* ======================================================== */}
          <div className="glass-panel p-5 rounded-2xl border border-purple-500/20 shadow-2xl relative flex flex-col justify-between">
            <div>
              <h3 className="font-display font-bold text-base text-white mb-2">
                📋 Stats
              </h3>

              <div className="space-y-1 font-mono text-xs divide-y divide-slate-800/60">
                
                <div className="flex justify-between py-1.5 px-2 rounded-lg hover:bg-purple-500/10 hover:shadow-sm transition-all duration-200 cursor-default">
                  <span className="text-slate-300">💵 Balance:</span>
                  <span className="font-bold text-white">${(bankroll + profit).toFixed(2)}</span>
                </div>

                <div className="flex justify-between py-1.5 px-2 rounded-lg hover:bg-purple-500/10 hover:shadow-sm transition-all duration-200 cursor-default">
                  <span className="text-slate-300">📈 Profit:</span>
                  <span className={`font-bold ${profit >= 0 ? 'text-emerald-400 text-glow-emerald' : 'text-crimson-bright text-glow-crimson'}`}>
                    ${profit.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between py-1.5 px-2 rounded-lg hover:bg-purple-500/10 hover:shadow-sm transition-all duration-200 cursor-default">
                  <span className="text-slate-300">🎯 Target:</span>
                  <span className="font-bold text-slate-200">${targetDollar.toFixed(2)}</span>
                </div>

                <div className="flex justify-between py-1.5 px-2 rounded-lg hover:bg-purple-500/10 hover:shadow-sm transition-all duration-200 cursor-default">
                  <span className="text-slate-300">🛑 Stop Loss:</span>
                  <span className={`font-bold ${stopLossAmount > 0 ? 'text-rose-400' : 'text-slate-400'}`}>
                    {stopLossAmount > 0 ? `$${stopLossAmount.toFixed(2)}` : 'Disabled'}
                  </span>
                </div>

                <div className="flex justify-between py-1.5 px-2 rounded-lg hover:bg-purple-500/10 hover:shadow-sm transition-all duration-200 cursor-default">
                  <span className="text-slate-300">🔮 Next Trade:</span>
                  <span className="font-bold text-purple-300">${amountVal}</span>
                </div>

                <div className="flex justify-between py-1.5 px-2 rounded-lg hover:bg-purple-500/10 hover:shadow-sm transition-all duration-200 cursor-default">
                  <span className="text-slate-300">✅ Total Wins:</span>
                  <span className="font-bold text-emerald-400">{wins}</span>
                </div>

                <div className="flex justify-between py-1.5 px-2 rounded-lg hover:bg-purple-500/10 hover:shadow-sm transition-all duration-200 cursor-default">
                  <span className="text-slate-300">❌ Total Losses:</span>
                  <span className="font-bold text-crimson-bright">{losses}</span>
                </div>

                <div className="flex justify-between py-1.5 px-2 rounded-lg hover:bg-purple-500/10 hover:shadow-sm transition-all duration-200 cursor-default">
                  <span className="text-slate-300">🔄 Total Trades Used:</span>
                  <span className="font-bold text-cyan-300">{used} / {totalTrades}</span>
                </div>

              </div>
            </div>

            {/* Bottom Buttons: Quotex, Support, History */}
            <div className="grid grid-cols-3 gap-2 pt-4 mt-2">
              <button
                type="button"
                onClick={openQuotex}
                className="py-2.5 px-2 rounded-xl font-mono font-bold text-xs bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white shadow-lg border border-emerald-400/30 active:scale-95 transition-all duration-200 btn-glow-emerald text-center"
                title="Trade on Quotex"
              >
                📊 Quotex
              </button>

              <button
                type="button"
                onClick={openSupport}
                className="py-2.5 px-2 rounded-xl font-mono font-bold text-xs bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white shadow-lg border border-blue-400/30 active:scale-95 transition-all duration-200 btn-glow-blue text-center"
                title="Get Support"
              >
                💬 Support
              </button>

              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setShowHistoryModal(true);
                }}
                className="py-2.5 px-2 rounded-xl font-mono font-bold text-xs bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white shadow-glow-violet border border-purple-400/30 active:scale-95 transition-all duration-200 btn-glow-violet text-center"
                title="View History"
              >
                📜 History
              </button>
            </div>

          </div>

        </div>

        {/* Expandable Visual Analytics Section */}
        {showAnalyticsDrawer && (
          <div className="mt-6 animate-fadeIn">
            <VisualAnalytics sessionState={fullSessionState} />
          </div>
        )}
      </main>

      {/* PnL Activity Heatmap (LeetCode Style) in the Footer */}
      <div className="relative z-10 max-w-[1140px] w-full mx-auto px-4 mb-4">
        <LeetCodeHeatmap 
          trades={allHistoricalTrades} 
          onSelectDateForHistory={() => setShowHistoryModal(true)}
        />
      </div>

      {/* Footer */}
      <footer className="relative z-10 py-3 text-center text-xs font-mono text-emerald-400 bg-dark-950/80 border-t border-slate-800/60 mt-auto">
        Powered by SH TRADER • Institutional Money Management & Quantitative Signal Staking
      </footer>

      {/* ======================================================== */}
      {/* MODALS & ALERTS */}
      {/* ======================================================== */}

      {/* 1. Terminal Alert & Milestone Modal (Required Wins, Target Hit, Stop Loss, Trade Limit) */}
      <TerminalAlertModal
        isOpen={alertModalState.isOpen}
        type={alertModalState.type}
        onClose={() => setAlertModalState((prev) => ({ ...prev, isOpen: false }))}
        onResetSession={handleReset}
        onOpenHistory={() => setShowHistoryModal(true)}
        stats={{
          profit,
          targetDollar,
          currentBalance: bankroll + profit,
          initialBankroll: bankroll,
          wins,
          reqWins,
          losses,
          tradesUsed: used,
          totalTrades,
          stopLossAmount,
        }}
      />

      {/* 2. Floating Cyberpunk Toast */}
      <TerminalToast toast={toast} onDismiss={() => setToast(null)} />

      {/* 3. Dedicated History Ledger Modal (Date Selection, Colorful Watermark, PDF & CSV Export, Supabase Sync) */}
      <DedicatedHistoryModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        history={allHistoricalTrades}
        onRefreshHistory={() => {
          fetchAllTrades().then(setAllHistoricalTrades);
        }}
        onEditTradeNote={(trade) => {
          setActiveTradeForNote(trade);
          setShowNoteModal(true);
        }}
      />

      {/* 3b. Interactive Trade Note Taking Modal */}
      <TradeNoteModal
        isOpen={showNoteModal}
        trade={activeTradeForNote}
        onSaveNote={handleSaveTradeNote}
        onClose={() => setShowNoteModal(false)}
      />

      {/* 4. Formula Specs Guide Modal */}
      <FormulaGuideModal
        isOpen={showFormulasModal}
        onClose={() => setShowFormulasModal(false)}
        payout={payout}
      />

      {/* 5. Audio Settings & Sound Test Modal */}
      <AudioSettingsModal
        isOpen={showAudioSettings}
        onClose={() => setShowAudioSettings(false)}
      />

    </div>
  );
};

export default App;
