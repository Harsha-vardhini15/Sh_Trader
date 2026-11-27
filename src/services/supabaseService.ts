import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { TradeRecord } from '../types';

const STORAGE_KEY_TRADES = 'sh_trader_all_trades_ledger_v2';
const STORAGE_KEY_CONFIG = 'sh_trader_supabase_credentials_v1';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected?: boolean;
}

// Retrieve configuration from localStorage or Vite environment variables
export const getSupabaseConfig = (): SupabaseConfig => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.url && parsed.anonKey) return parsed;
    }
  } catch {}

  const envUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
  const envKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

  return {
    url: envUrl,
    anonKey: envKey,
    isConnected: false,
  };
};

export const saveSupabaseConfig = (cfg: SupabaseConfig): void => {
  try {
    localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(cfg));
  } catch {}
};

// Singleton Supabase client
let supabaseClient: SupabaseClient | null = null;

export const getSupabaseClient = (): SupabaseClient | null => {
  const cfg = getSupabaseConfig();
  if (!cfg.url || !cfg.anonKey) return null;

  if (!supabaseClient) {
    try {
      supabaseClient = createClient(cfg.url, cfg.anonKey);
    } catch {
      supabaseClient = null;
    }
  }
  return supabaseClient;
};

export const testSupabaseConnection = async (url: string, anonKey: string): Promise<{ success: boolean; message: string }> => {
  try {
    const testClient = createClient(url, anonKey);
    // Ping by querying trades or auth status
    const { error } = await testClient.from('trades').select('id').limit(1);
    if (error && error.code !== 'PGRST116') {
      return { success: false, message: error.message || 'Failed to query trades table.' };
    }
    return { success: true, message: 'Connected to Supabase database successfully!' };
  } catch (err: any) {
    return { success: false, message: err.message || 'Connection error. Check URL and Key.' };
  }
};

// ==========================================
// LOCAL STORAGE PERSISTENCE (ALWAYS ACTIVE)
// ==========================================

export const getLocalTrades = (): TradeRecord[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TRADES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
};

export const saveLocalTrades = (trades: TradeRecord[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY_TRADES, JSON.stringify(trades));
  } catch {}
};

// ==========================================
// DUAL-STORAGE UNIFIED REPOSITORY
// ==========================================

export const saveTradeRecord = async (trade: TradeRecord): Promise<void> => {
  // 1. Immediately persist to LocalStorage
  const local = getLocalTrades();
  const exists = local.some((t) => t.id === trade.id);
  const updated = exists ? local.map((t) => (t.id === trade.id ? trade : t)) : [trade, ...local];
  saveLocalTrades(updated);

  // 2. Persist to Supabase if client is ready
  const client = getSupabaseClient();
  if (client) {
    try {
      await client.from('trades').upsert({
        id: trade.id,
        trade_number: trade.tradeNumber,
        stake: trade.stake,
        result: trade.result,
        profit_change: trade.profitChange,
        profit_after: trade.profitAfter,
        balance_before: trade.balanceBefore,
        balance_after: trade.balanceAfter,
        mode: trade.mode,
        strategy: trade.strategy,
        note: trade.note || '',
        timestamp: trade.timestamp,
        formatted_date: trade.formattedDate,
        formatted_time: trade.formattedTime,
      });
    } catch (e) {
      console.warn('Supabase sync background notice:', e);
    }
  }
};

export const updateTradeNote = async (tradeId: string, note: string): Promise<void> => {
  // 1. Update in local storage
  const local = getLocalTrades();
  const updated = local.map((t) => (t.id === tradeId ? { ...t, note } : t));
  saveLocalTrades(updated);

  // 2. Update in Supabase
  const client = getSupabaseClient();
  if (client) {
    try {
      await client.from('trades').update({ note }).eq('id', tradeId);
    } catch (e) {
      console.warn('Supabase note update notice:', e);
    }
  }
};

export const fetchAllTrades = async (): Promise<TradeRecord[]> => {
  const local = getLocalTrades();

  const client = getSupabaseClient();
  if (!client) return local;

  try {
    const { data, error } = await client
      .from('trades')
      .select('*')
      .order('timestamp', { ascending: false });

    if (!error && data && data.length > 0) {
      const mapped: TradeRecord[] = data.map((d: any) => ({
        id: d.id,
        tradeNumber: d.trade_number,
        stake: Number(d.stake),
        result: d.result,
        profitChange: Number(d.profit_change),
        profitAfter: Number(d.profit_after),
        balanceBefore: Number(d.balance_before),
        balanceAfter: Number(d.balance_after),
        mode: d.mode,
        strategy: d.strategy,
        note: d.note || '',
        timestamp: Number(d.timestamp),
        formattedDate: d.formatted_date || new Date(Number(d.timestamp)).toISOString().split('T')[0],
        formattedTime: d.formatted_time || new Date(Number(d.timestamp)).toTimeString().split(' ')[0],
        winsAfter: 0,
        lossesAfter: 0,
        remainingWinsAfter: 0,
        remainingProfitAfter: 0,
      }));

      // Merge remote with local (ensuring no duplicates)
      const mergedMap = new Map<string, TradeRecord>();
      [...local, ...mapped].forEach((t) => mergedMap.set(t.id, t));
      const mergedList = Array.from(mergedMap.values()).sort((a, b) => b.timestamp - a.timestamp);
      saveLocalTrades(mergedList);
      return mergedList;
    }
  } catch (err) {
    console.warn('Supabase fetch failed, falling back to local storage:', err);
  }

  return local;
};

export const deleteTradeRecord = async (tradeId: string): Promise<void> => {
  const local = getLocalTrades();
  saveLocalTrades(local.filter((t) => t.id !== tradeId));

  const client = getSupabaseClient();
  if (client) {
    try {
      await client.from('trades').delete().eq('id', tradeId);
    } catch {}
  }
};

// ==========================================
// DAILY AGGREGATIONS FOR LEETCODE HEATMAP
// ==========================================

export interface DayPnLSummary {
  date: string; // YYYY-MM-DD
  profit: number;
  tradeCount: number;
  wins: number;
  losses: number;
  winRate: number;
}

export const getDailyPnLMap = (trades: TradeRecord[]): Record<string, DayPnLSummary> => {
  const map: Record<string, DayPnLSummary> = {};

  trades.forEach((trade) => {
    const d = trade.formattedDate || new Date(trade.timestamp).toISOString().split('T')[0];
    if (!map[d]) {
      map[d] = {
        date: d,
        profit: 0,
        tradeCount: 0,
        wins: 0,
        losses: 0,
        winRate: 0,
      };
    }
    map[d].profit += trade.profitChange;
    map[d].tradeCount += 1;
    if (trade.result === 'WIN') {
      map[d].wins += 1;
    } else {
      map[d].losses += 1;
    }
    map[d].winRate = map[d].tradeCount > 0 ? (map[d].wins / map[d].tradeCount) * 100 : 0;
  });

  return map;
};
