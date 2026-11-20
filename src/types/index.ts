export type TradeMode = 'SAFE' | 'RUSH' | 'TARGET_WIN1';

export type SessionStatus = 
  | 'IDLE' 
  | 'ACTIVE' 
  | 'TARGET_ACHIEVED' 
  | 'STOP_LOSS_REACHED' 
  | 'REQUIRED_WINS_COMPLETED' 
  | 'TRADE_LIMIT_REACHED';

export type TradeResult = 'WIN' | 'LOSS';

export interface TradeRecord {
  id: string;
  tradeNumber: number;
  stake: number;
  result: TradeResult;
  profitChange: number;
  profitAfter: number;
  balanceBefore: number;
  balanceAfter: number;
  mode: TradeMode;
  timestamp: number;
  winsAfter: number;
  lossesAfter: number;
  remainingWinsAfter: number;
  remainingProfitAfter: number;
}

export interface SessionConfig {
  bankroll: number;
  payout: number;
  trades: number;
  targetProfit: number;
  targetType: 'DOLLAR' | 'PERCENT';
  reqWins: number;
  stopLoss: number;
  mode: TradeMode;
}

export interface SessionState {
  config: SessionConfig;
  initialCapital: number;
  currentBalance: number;
  profit: number;
  wins: number;
  losses: number;
  totalTradesUsed: number;
  history: TradeRecord[];
  recommendedStake: number;
  manualStake: number | null;
  sessionStatus: SessionStatus;
  statusReason?: string;
  startTime: number | null;
  endTime: number | null;
}
