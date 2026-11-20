import React, { useState, useEffect } from 'react';
import { 
  Volume2, 
  VolumeX, 
  BookOpen,
  RotateCcw,
  Sparkles,
  Zap
} from 'lucide-react';
import { SessionState } from '../types';
import { playClickSound, setSoundMuted, getSoundMuted } from '../utils/soundEffects';

interface HeaderProps {
  sessionState: SessionState;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenFormulas: () => void;
  onResetSession: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  sessionState,
  activeTab,
  setActiveTab,
  onOpenFormulas,
  onResetSession,
}) => {
  const [muted, setMuted] = useState(getSoundMuted());

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) {
      playClickSound();
    }
  };

  const breakEvenRate = ((1 / sessionState.config.payout) * 100).toFixed(1);
  const isProfitable = sessionState.profit >= 0;

  return (
    <header className="sticky top-0 z-30 w-full glass-panel border-b border-purple-500/20 bg-dark-950/85 backdrop-blur-xl px-4 py-3">
      <div className="flex items-center justify-between">
        
        {/* Brand identity: Monogram + SH TRADER logo */}
        <div className="flex items-center space-x-2.5">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl blur-sm opacity-70 group-hover:opacity-100 transition duration-300"></div>
            <div className="relative h-10 w-10 rounded-xl bg-black border border-purple-500/50 flex items-center justify-center overflow-hidden shadow-glow-violet">
              <img 
                src="/sh_trader_logo.jpg" 
                alt="SH TRADER Logo" 
                className="w-full h-full object-cover scale-105"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-display font-extrabold text-base tracking-tight text-white leading-tight">
                SH TRADER
              </span>
              <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-purple-500/15 border border-purple-500/30 text-purple-300">
                PRO
              </span>
            </div>
            <div className="flex items-center space-x-1 text-[10px] text-slate-400 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>BEP: {breakEvenRate}%</span>
            </div>
          </div>
        </div>

        {/* Quick balance badge & actions */}
        <div className="flex items-center space-x-1.5">
          
          {/* Live Balance Pill */}
          <div className="flex flex-col items-end px-2.5 py-1 rounded-xl bg-dark-900/80 border border-purple-500/20">
            <span className="text-[9px] font-mono text-slate-400 uppercase">Balance</span>
            <span className={`font-mono font-bold text-xs ${isProfitable ? 'text-emerald-400' : 'text-crimson-bright'}`}>
              ${sessionState.currentBalance.toFixed(2)}
            </span>
          </div>

          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            title={muted ? 'Unmute Audio' : 'Mute Audio'}
            className="p-2 rounded-xl bg-dark-900/80 border border-white/10 text-slate-300 hover:text-purple-300 transition-colors"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-slate-500" /> : <Volume2 className="w-3.5 h-3.5 text-purple-400" />}
          </button>

          {/* Reset Quick Button */}
          <button
            onClick={() => {
              playClickSound();
              onResetSession();
            }}
            title="Reset Session"
            className="p-2 rounded-xl bg-purple-600/15 hover:bg-purple-600/25 border border-purple-500/30 text-purple-300 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </header>
  );
};
