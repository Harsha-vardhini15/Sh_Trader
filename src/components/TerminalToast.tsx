import React, { useEffect } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastType = 'warning' | 'error' | 'success' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

interface TerminalToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const TerminalToast: React.FC<TerminalToastProps> = ({ toast, onDismiss }) => {
  useEffect(() => {
    if (!toast) return;
    const duration = toast.duration || 3200;
    const timer = setTimeout(() => {
      onDismiss();
    }, duration);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const getStyle = () => {
    switch (toast.type) {
      case 'error':
        return {
          icon: AlertCircle,
          border: 'border-rose-500/40 shadow-[0_0_25px_rgba(244,63,94,0.35)]',
          bg: 'bg-[#1a080d]/95',
          text: 'text-rose-300',
          iconColor: 'text-rose-400',
        };
      case 'warning':
        return {
          icon: AlertTriangle,
          border: 'border-amber-500/40 shadow-[0_0_25px_rgba(245,158,11,0.35)]',
          bg: 'bg-[#1a1406]/95',
          text: 'text-amber-300',
          iconColor: 'text-amber-400',
        };
      case 'success':
        return {
          icon: CheckCircle2,
          border: 'border-emerald-500/40 shadow-[0_0_25px_rgba(16,185,129,0.35)]',
          bg: 'bg-[#081810]/95',
          text: 'text-emerald-300',
          iconColor: 'text-emerald-400',
        };
      case 'info':
      default:
        return {
          icon: Info,
          border: 'border-purple-500/40 shadow-[0_0_25px_rgba(168,85,247,0.35)]',
          bg: 'bg-[#120a22]/95',
          text: 'text-purple-300',
          iconColor: 'text-purple-400',
        };
    }
  };

  const style = getStyle();
  const Icon = style.icon;

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center space-x-2.5 px-4 py-3 rounded-2xl border backdrop-blur-xl transition-all duration-300 animate-fadeIn cursor-pointer max-w-sm sm:max-w-md w-auto"
      style={{
        backgroundColor: style.bg,
      }}
      onClick={onDismiss}
    >
      <div className={`p-1.5 rounded-xl bg-black/40 border border-white/10 ${style.iconColor}`}>
        <Icon className="w-4 h-4" />
      </div>

      <span className={`text-xs font-mono font-medium ${style.text} flex-1`}>
        {toast.message}
      </span>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDismiss();
        }}
        className="text-slate-400 hover:text-white transition-colors p-1"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
