import { TradeMode, SessionStatus, TradeResult, TradeRecord, SessionState, SessionConfig } from '../types';

/**
 * Calculates absolute target profit in dollars based on percentage or dollar toggle.
 */
export function resolveTargetProfit(bankroll: number, targetInput: number, targetType: 'DOLLAR' | 'PERCENT'): number {
  if (targetType === 'PERCENT') {
    return (targetInput / 100) * bankroll;
  }
  return targetInput;
}

/**
 * PRESERVED MATHEMATICAL ENGINE — EXACT IMPLEMENTATION
 * Calculates next recommended stake adhering strictly to original formulas.
 */
export function calculateNextStake(params: {
  target: number;
  profit: number;
  reqWins: number;
  wins: number;
  losses: number;
  payout: number;
  mode: TradeMode;
  currentBalance: number;
}): number {
  const { target, profit, reqWins, wins, losses, payout, mode, currentBalance } = params;

  if (currentBalance <= 0) {
    return 0;
  }

  const effectivePayout = payout > 1 ? payout : 1.85;

  if (mode === 'TARGET_WIN1') {
    // Target Win1 — mtg1 exact formula
    const remainingWins = Math.max(1, reqWins - wins);
    const perWin = (target - profit) / remainingWins;
    let totalNeeded = perWin;

    // Preserved double-counting behavior during losses as required
    if (profit < 0) {
      totalNeeded += Math.abs(profit);
    }

    const calculatedStake = Math.ceil(totalNeeded / (effectivePayout - 1));
    let stake = Math.max(1, parseInt(calculatedStake.toString(), 10));

    // Cap stake at current balance
    if (currentBalance > 0) {
      stake = Math.min(stake, Math.floor(currentBalance));
    }
    return stake;
  } else {
    // SAFE and RUSH — calcNext() exact formula
    const remainingProfit = target - profit;
    const remainingWins = Math.max(1, reqWins - wins);
    let base = remainingProfit / (remainingWins * (effectivePayout - 1));

    if (losses > 0) {
      base *= 1 + (losses * 0.3);
    }

    if (mode === 'SAFE') {
      base *= 0.7;
    } else if (mode === 'RUSH') {
      base *= 1.5;
    }

    const calculatedStake = Math.max(1, Math.ceil(base));
    let stake = parseInt(calculatedStake.toString(), 10);

    // Cap stake at current balance
    if (currentBalance > 0) {
      stake = Math.min(stake, Math.floor(currentBalance));
    }
    return stake;
  }
}

/**
 * Checks session stopping conditions in exact sequence.
 */
export function evaluateSessionStatus(
  profit: number,
  target: number,
  wins: number,
  reqWins: number,
  totalTradesUsed: number,
  maxTrades: number,
  stopLoss: number,
  currentBalance: number
): { status: SessionStatus; reason?: string } {
  // 1. Target profit reached
  if (profit >= target) {
    return {
      status: 'TARGET_ACHIEVED',
      reason: `Target profit of $${target.toFixed(2)} achieved with total profit of $${profit.toFixed(2)}!`,
    };
  }

  // 2. Required wins completed
  if (wins >= reqWins) {
    return {
      status: 'REQUIRED_WINS_COMPLETED',
      reason: `Completed all ${reqWins} required winning trades!`,
    };
  }

  // 3. Trade limit reached
  if (totalTradesUsed >= maxTrades) {
    return {
      status: 'TRADE_LIMIT_REACHED',
      reason: `Maximum session trade limit (${maxTrades}) reached.`,
    };
  }

  // 4. Stop loss reached or balance exhausted
  if (stopLoss > 0 && profit <= -stopLoss) {
    return {
      status: 'STOP_LOSS_REACHED',
      reason: `Stop loss threshold reached (-$${stopLoss.toFixed(2)}).`,
    };
  }

  if (currentBalance < 1) {
    return {
      status: 'STOP_LOSS_REACHED',
      reason: 'Account balance exhausted below minimum staking limit ($1).',
    };
  }

  return { status: 'ACTIVE' };
}

/**
 * Executes a trade (WIN or LOSS) and returns the updated state.
 */
export function executeTrade(
  currentState: SessionState,
  result: TradeResult,
  customStake?: number
): SessionState {
  if (currentState.sessionStatus !== 'ACTIVE') {
    return currentState;
  }

  const { config, currentBalance, profit, wins, losses, totalTradesUsed, history } = currentState;
  const effectiveTarget = resolveTargetProfit(config.bankroll, config.targetProfit, config.targetType);

  // Integer-dollar staking
  const activeStake = customStake !== undefined && customStake !== null
    ? Math.max(1, parseInt(customStake.toString(), 10))
    : currentState.manualStake !== null
      ? Math.max(1, parseInt(currentState.manualStake.toString(), 10))
      : currentState.recommendedStake;

  // Stake capped at current balance
  const boundedStake = Math.min(activeStake, Math.floor(currentBalance));
  if (boundedStake <= 0) {
    return {
      ...currentState,
      sessionStatus: 'STOP_LOSS_REACHED',
      statusReason: 'Insufficient balance to place stake.',
    };
  }

  let profitDelta = 0;
  let newWins = wins;
  let newLosses = losses;

  if (result === 'WIN') {
    // Win: profit += stake * (payout - 1)
    profitDelta = boundedStake * (config.payout - 1);
    newWins += 1;
  } else {
    // Loss: profit -= stake
    profitDelta = -boundedStake;
    newLosses += 1;
  }

  const newProfit = profit + profitDelta;
  const newBalance = currentState.initialCapital + newProfit;
  const newTotalTrades = totalTradesUsed + 1;

  const evaluation = evaluateSessionStatus(
    newProfit,
    effectiveTarget,
    newWins,
    config.reqWins,
    newTotalTrades,
    config.trades,
    config.stopLoss,
    newBalance
  );

  const now = new Date();
  const tradeRecord: TradeRecord = {
    id: `trade-${newTotalTrades}-${Date.now()}`,
    tradeNumber: newTotalTrades,
    stake: boundedStake,
    result,
    profitChange: profitDelta,
    profitAfter: newProfit,
    balanceBefore: currentBalance,
    balanceAfter: newBalance,
    mode: config.mode,
    strategy: config.strategy || 'QXB FLOKI ZX',
    note: '',
    timestamp: Date.now(),
    formattedDate: now.toISOString().split('T')[0],
    formattedTime: now.toTimeString().split(' ')[0],
    winsAfter: newWins,
    lossesAfter: newLosses,
    remainingWinsAfter: Math.max(0, config.reqWins - newWins),
    remainingProfitAfter: Math.max(0, effectiveTarget - newProfit),
  };

  const nextRecommendedStake = evaluation.status === 'ACTIVE'
    ? calculateNextStake({
        target: effectiveTarget,
        profit: newProfit,
        reqWins: config.reqWins,
        wins: newWins,
        losses: newLosses,
        payout: config.payout,
        mode: config.mode,
        currentBalance: newBalance,
      })
    : 0;

  return {
    ...currentState,
    currentBalance: newBalance,
    profit: newProfit,
    wins: newWins,
    losses: newLosses,
    totalTradesUsed: newTotalTrades,
    history: [tradeRecord, ...history],
    recommendedStake: nextRecommendedStake,
    manualStake: null, // Reset manual stake after trade execution
    sessionStatus: evaluation.status,
    statusReason: evaluation.reason,
    endTime: evaluation.status !== 'ACTIVE' ? Date.now() : null,
  };
}

/**
 * Reverts the latest trade, restoring the exact previous state and recalculating stake.
 * Works even if the session was completed or stopped by that last trade.
 */
export function undoLastTrade(currentState: SessionState): SessionState {
  if (currentState.history.length === 0) {
    return currentState;
  }

  const [lastTrade, ...remainingHistory] = currentState.history;
  const effectiveTarget = resolveTargetProfit(
    currentState.config.bankroll,
    currentState.config.targetProfit,
    currentState.config.targetType
  );

  let newWins = currentState.wins;
  let newLosses = currentState.losses;

  if (lastTrade.result === 'WIN') {
    newWins = Math.max(0, newWins - 1);
  } else {
    newLosses = Math.max(0, newLosses - 1);
  }

  const newTotalTrades = Math.max(0, currentState.totalTradesUsed - 1);
  const newBalance = lastTrade.balanceBefore;
  const newProfit = newBalance - currentState.initialCapital;

  const nextRecommendedStake = calculateNextStake({
    target: effectiveTarget,
    profit: newProfit,
    reqWins: currentState.config.reqWins,
    wins: newWins,
    losses: newLosses,
    payout: currentState.config.payout,
    mode: currentState.config.mode,
    currentBalance: newBalance,
  });

  return {
    ...currentState,
    currentBalance: newBalance,
    profit: newProfit,
    wins: newWins,
    losses: newLosses,
    totalTradesUsed: newTotalTrades,
    history: remainingHistory,
    recommendedStake: nextRecommendedStake,
    manualStake: null,
    sessionStatus: 'ACTIVE',
    statusReason: undefined,
    endTime: null,
  };
}

/**
 * Initialize a brand new session from user configuration.
 */
export function initializeSession(config: SessionConfig): SessionState {
  const effectiveTarget = resolveTargetProfit(config.bankroll, config.targetProfit, config.targetType);
  
  const initialStake = calculateNextStake({
    target: effectiveTarget,
    profit: 0,
    reqWins: config.reqWins,
    wins: 0,
    losses: 0,
    payout: config.payout,
    mode: config.mode,
    currentBalance: config.bankroll,
  });

  return {
    config,
    initialCapital: config.bankroll,
    currentBalance: config.bankroll,
    profit: 0,
    wins: 0,
    losses: 0,
    totalTradesUsed: 0,
    history: [],
    recommendedStake: initialStake,
    manualStake: null,
    sessionStatus: 'ACTIVE',
    startTime: Date.now(),
    endTime: null,
  };
}
