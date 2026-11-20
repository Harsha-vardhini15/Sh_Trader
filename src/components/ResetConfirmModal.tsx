import React from 'react';
import { AlertTriangle, RotateCcw, X } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';

interface ResetConfirmModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md rounded-3xl p-6 bg-dark-900 border border-purple-500/30 shadow-2xl">
        
        <button
          onClick={() => {
            playClickSound();
            onCancel();
          }}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mb-3 shadow-lg">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h3 className="font-display font-bold text-xl text-slate-100">
            Reset Trading Session?
          </h3>
          <p className="text-xs text-slate-400 font-mono mt-1.5 max-w-xs">
            This will wipe the current session statistics and reset the capital back to the initial bankroll. This action cannot be undone.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => {
              playClickSound();
              onCancel();
            }}
            className="py-2.5 px-4 rounded-xl font-mono text-xs font-semibold bg-dark-950 hover:bg-dark-850 border border-white/10 text-slate-300 hover:text-white transition-all"
          >
            Cancel
          </button>

          <button
            onClick={() => {
              playClickSound();
              onConfirm();
            }}
            className="py-2.5 px-4 rounded-xl font-mono text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-glow-crimson transition-all flex items-center justify-center space-x-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Confirm Reset</span>
          </button>
        </div>

      </div>
    </div>
  );
};
