-- ============================================================
-- SH TRADER PRO — SUPABASE POSTGRESQL SCHEMA
-- Execute this script in the Supabase SQL Editor
-- ============================================================

-- Create the trades table
CREATE TABLE IF NOT EXISTS public.trades (
    id TEXT PRIMARY KEY,
    trade_number INTEGER NOT NULL,
    stake NUMERIC NOT NULL,
    result TEXT NOT NULL CHECK (result IN ('WIN', 'LOSS')),
    profit_change NUMERIC NOT NULL,
    profit_after NUMERIC NOT NULL,
    balance_before NUMERIC NOT NULL,
    balance_after NUMERIC NOT NULL,
    mode TEXT NOT NULL,
    strategy TEXT NOT NULL,
    note TEXT DEFAULT '',
    timestamp BIGINT NOT NULL,
    formatted_date TEXT NOT NULL,
    formatted_time TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW())
);

-- Indexes for lightning-fast history filtering
CREATE INDEX IF NOT EXISTS idx_trades_formatted_date ON public.trades (formatted_date);
CREATE INDEX IF NOT EXISTS idx_trades_strategy ON public.trades (strategy);
CREATE INDEX IF NOT EXISTS idx_trades_timestamp ON public.trades (timestamp DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;

-- Allow anonymous access for the terminal client
CREATE POLICY "Allow public read and write access on trades"
ON public.trades
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);
