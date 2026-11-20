import React from 'react';
import { Shield, Zap, Target } from 'lucide-react';
import { TradeMode, SessionState } from '../types';
import { playClickSound } from '../utils/soundEffects';

interface ModeSelectorProps {
  currentMode: TradeMode;
  onSelectMode: (mode: TradeMode) => void;
  sessionState: SessionState;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({
  currentMode,
  onSelectMode,
  sessionState,
}) => {
  const modes = [
    {
      id: 'SAFE' as TradeMode,
      name: 'SAFE',
      multiplier: '×0.7',
      color: 'emerald',
      icon: Shield,
      activeBorder: 'border-emerald-400 shadow-glow-emerald bg-emerald-950/40 text-emerald-300',
      inactiveBorder: 'border-white/5 bg-dark-900/60 text-slate-400',
      badge: sessionState.losses > 0 ? `+${sessionState.losses * 30}% loss` : 'Normal',
    },
    {
      id: 'RUSH' as TradeMode,
      name: 'RUSH',
      multiplier: '×1.5',
      color: 'crimson',
      icon: Zap,
      activeBorder: 'border-crimson-neon shadow-glow-crimson bg-crimson-deep/30 text-rose-300',
      inactiveBorder: 'border-white/5 bg-dark-900/60 text-slate-400',
      badge: 'Aggressive',
    },
    {
      id: 'TARGET_WIN1' as TradeMode,
      name: 'WIN1',
      multiplier: 'MTG-1',
      color: 'violet',
      icon: Target,
      activeBorder: 'border-purple-400 shadow-glow-violet bg-purple-950/40 text-purple-300',
      inactiveBorder: 'border-white/5 bg-dark-900/60 text-slate-400',
      badge: sessionState.profit < 0 ? 'Deficit' : 'Win1',
    },
  ];

  return (
    <div className="px-4 py-1">
      <div className="grid grid-cols-3 gap-2">
        {modes.map((mode) => {
          const isSelected = currentMode === mode.id;
          const Icon = mode.icon;

          return (
            <button
              key={mode.id}
              onClick={() => {
                if (currentMode !== mode.id) {
                  playClickSound();
                  onSelectMode(mode.id);
                }
              }}
              className={`py-2 px-2 rounded-2xl border text-center transition-all flex flex-col items-center justify-center relative ${
                isSelected ? `${mode.activeBorder} scale-[1.02]` : `${mode.inactiveBorder} hover:bg-dark-850`
              }`}
            >
              <div className="flex items-center space-x-1 mb-0.5">
                <Icon className="w-3.5 h-3.5" />
                <span className="font-display font-bold text-xs tracking-wide">
                  {mode.name}
                </span>
              </div>
              <div className="flex items-center space-x-1 text-[10px] font-mono">
                <span className="font-semibold">{mode.multiplier}</span>
                <span className="text-[8px] opacity-75">({mode.badge})</span>
              </div>

              {isSelected && (
                <span className="absolute -top-1 w-6 h-0.5 rounded-full bg-white/70"></span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
