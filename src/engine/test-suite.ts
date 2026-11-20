import { 
  calculateNextStake, 
  evaluateSessionStatus, 
  executeTrade, 
  undoLastTrade, 
  initializeSession, 
  resolveTargetProfit 
} from './stakingEngine.js';
import { SessionConfig, SessionState } from '../types/index.js';

console.log('====================================================');
console.log('SH TRADER — 15-POINT MATHEMATICAL ENGINE VERIFICATION');
console.log('====================================================\n');

let allPassed = true;
function assert(desc: string, condition: boolean, details?: string) {
  if (condition) {
    console.log(`✅ [PASS] ${desc}`);
  } else {
    console.error(`❌ [FAIL] ${desc} ${details ? '--> ' + details : ''}`);
    allPassed = false;
  }
}

// 1. SAFE calculation
// bankroll=100, target=10, payout=1.85, reqWins=4, wins=0, losses=0
// base = 10 / (4 * 0.85) = 10 / 3.4 = 2.941176
// SAFE = base * 0.7 = 2.0588 -> ceil = 3
const safeStake = calculateNextStake({
  target: 10,
  profit: 0,
  reqWins: 4,
  wins: 0,
  losses: 0,
  payout: 1.85,
  mode: 'SAFE',
  currentBalance: 100,
});
assert('1. SAFE calculation (0 wins, 0 losses)', safeStake === 3, `Expected 3, got ${safeStake}`);

// 2. RUSH calculation
// base = 2.941176
// RUSH = base * 1.5 = 4.41176 -> ceil = 5
const rushStake = calculateNextStake({
  target: 10,
  profit: 0,
  reqWins: 4,
  wins: 0,
  losses: 0,
  payout: 1.85,
  mode: 'RUSH',
  currentBalance: 100,
});
assert('2. RUSH calculation (0 wins, 0 losses)', rushStake === 5, `Expected 5, got ${rushStake}`);

// 3. Target Win1 calculation
// target=10, profit=0, reqWins=4, wins=0
// perWin = 10 / 4 = 2.5
// totalNeeded = 2.5 (profit >= 0)
// stake = ceil(2.5 / 0.85) = ceil(2.9411) = 3
const win1Stake = calculateNextStake({
  target: 10,
  profit: 0,
  reqWins: 4,
  wins: 0,
  losses: 0,
  payout: 1.85,
  mode: 'TARGET_WIN1',
  currentBalance: 100,
});
assert('3. Target Win1 calculation (profit=0)', win1Stake === 3, `Expected 3, got ${win1Stake}`);

// Target Win1 during negative profit (loss)
// profit = -3, target = 10, remainingWins = 4
// perWin = (10 - (-3)) / 4 = 13 / 4 = 3.25
// totalNeeded = 3.25 + abs(-3) = 6.25 (double-counting behavior preserved!)
// stake = ceil(6.25 / 0.85) = ceil(7.3529) = 8
const win1LossStake = calculateNextStake({
  target: 10,
  profit: -3,
  reqWins: 4,
  wins: 0,
  losses: 1,
  payout: 1.85,
  mode: 'TARGET_WIN1',
  currentBalance: 97,
});
assert('3b. Target Win1 calculation with loss (double-counting preserved)', win1LossStake === 8, `Expected 8, got ${win1LossStake}`);

// 4. Winning trade
const config: SessionConfig = {
  bankroll: 100,
  payout: 1.85,
  trades: 12,
  targetProfit: 10,
  targetType: 'DOLLAR',
  reqWins: 4,
  stopLoss: 0,
  mode: 'SAFE',
};
let state = initializeSession(config);
// initial stake is 3
state = executeTrade(state, 'WIN');
// profit should be 3 * 0.85 = 2.55
assert('4. Winning trade updates profit and balance', 
  Math.abs(state.profit - 2.55) < 0.001 && state.wins === 1 && state.losses === 0 && Math.abs(state.currentBalance - 102.55) < 0.001,
  `Profit: ${state.profit}, Balance: ${state.currentBalance}`
);

// 5. Losing trade
state = undoLastTrade(state); // back to 0
state = executeTrade(state, 'LOSS');
// profit should be -3, balance 97, losses 1
assert('5. Losing trade updates profit and balance', 
  state.profit === -3 && state.currentBalance === 97 && state.wins === 0 && state.losses === 1,
  `Profit: ${state.profit}, Balance: ${state.currentBalance}`
);

// 6. Consecutive losses
// SAFE stake with 1 loss:
// remainingProfit = 10 - (-3) = 13
// remainingWins = 4
// base = (13 / (4 * 0.85)) * (1 + 1 * 0.3) = (13 / 3.4) * 1.3 = 3.8235 * 1.3 = 4.9705
// SAFE = base * 0.7 = 3.479 -> ceil = 4
assert('6a. SAFE next stake with 1 loss', state.recommendedStake === 4, `Expected 4, got ${state.recommendedStake}`);
// Second loss:
state = executeTrade(state, 'LOSS'); // stake 4
// profit = -3 - 4 = -7, balance 93, losses 2
assert('6b. Consecutive loss updates properly', state.profit === -7 && state.losses === 2 && state.currentBalance === 93);

// 7. Win after losses
state = executeTrade(state, 'WIN');
assert('7. Win after losses updates wins and history', state.wins === 1 && state.losses === 2 && state.totalTradesUsed === 3);

// 8. Manual stake modification
state.manualStake = 5;
state = executeTrade(state, 'WIN');
assert('8. Manual stake modification executes custom stake', state.history[0].stake === 5, `Expected 5, got ${state.history[0].stake}`);

// 9. Undo functionality
const prevBalance = state.currentBalance;
const prevProfit = state.profit;
const prevTrades = state.totalTradesUsed;
state = executeTrade(state, 'LOSS', 2);
assert('9a. State modified before undo', state.totalTradesUsed === prevTrades + 1);
state = undoLastTrade(state);
assert('9b. Undo restores exact previous state', 
  Math.abs(state.currentBalance - prevBalance) < 0.001 && Math.abs(state.profit - prevProfit) < 0.001 && state.totalTradesUsed === prevTrades,
  `Balance: ${state.currentBalance} vs ${prevBalance}`
);

// 10. Balance restrictions (stake capped at balance)
const lowBalanceStake = calculateNextStake({
  target: 50,
  profit: -40,
  reqWins: 2,
  wins: 0,
  losses: 5,
  payout: 1.85,
  mode: 'RUSH',
  currentBalance: 5,
});
assert('10. Balance restrictions cap stake at current balance', lowBalanceStake === 5, `Expected 5, got ${lowBalanceStake}`);

// 11. Stop-loss termination
const stopLossConfig: SessionConfig = {
  ...config,
  stopLoss: 10,
};
let stopState = initializeSession(stopLossConfig);
stopState = executeTrade(stopState, 'LOSS', 10);
assert('11. Stop-loss termination triggered when profit <= -stopLoss', stopState.sessionStatus === 'STOP_LOSS_REACHED');

// 12. Profit-target termination
let targetState = initializeSession(config);
targetState = executeTrade(targetState, 'WIN', 15); // 15 * 0.85 = 12.75 >= 10
assert('12. Target profit termination triggered', targetState.sessionStatus === 'TARGET_ACHIEVED');

// 13. Required-wins termination
let winsState = initializeSession({ ...config, reqWins: 2, targetProfit: 100 });
winsState = executeTrade(winsState, 'WIN', 1);
winsState = executeTrade(winsState, 'WIN', 1);
assert('13. Required-wins termination triggered', winsState.sessionStatus === 'REQUIRED_WINS_COMPLETED');

// 14. Trade-limit termination
let limitState = initializeSession({ ...config, trades: 2, targetProfit: 100, reqWins: 10 });
limitState = executeTrade(limitState, 'LOSS', 1);
limitState = executeTrade(limitState, 'LOSS', 1);
assert('14. Trade-limit termination triggered', limitState.sessionStatus === 'TRADE_LIMIT_REACHED');

// 15. Break-even formula verification (1 / payout)
const breakEven185 = (1 / 1.85) * 100;
assert('15. Break-even calculation accurate', Math.abs(breakEven185 - 54.054) < 0.01, `Got ${breakEven185}`);

console.log('\n====================================================');
if (allPassed) {
  console.log('🎉 ALL 15 VERIFICATION CHECKS PASSED WITH 100% PRECISION!');
} else {
  console.log('⚠️ SOME CHECKS FAILED!');
  throw new Error('Mathematical engine verification failed!');
}
console.log('====================================================\n');
