import React, { useState, useEffect } from 'react';
import { 
  Wifi, 
  Battery, 
  Signal, 
  Smartphone, 
  Monitor, 
  Sparkles,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';

interface MobilePhoneFrameProps {
  children: React.ReactNode;
  viewMode: 'phone' | 'desktop' | 'fullMobile';
  setViewMode: (mode: 'phone' | 'desktop' | 'fullMobile') => void;
  sessionStatus: string;
}

export const MobilePhoneFrame: React.FC<MobilePhoneFrameProps> = ({
  children,
  viewMode,
  setViewMode,
  sessionStatus,
}) => {
  const [time, setTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  // If in desktop view mode, render children directly in normal desktop layout
  if (viewMode === 'desktop') {
    return (
      <div className="relative w-full">
        {/* Floating view toggle bar */}
        <div className="sticky top-20 z-30 flex justify-end max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-2">
          <div className="flex items-center p-1 rounded-xl bg-dark-900/90 border border-purple-500/30 shadow-2xl backdrop-blur-md">
            <button
              onClick={() => {
                playClickSound();
                setViewMode('phone');
              }}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono text-purple-300 hover:text-white hover:bg-purple-600/20 transition-all"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Switch to Phone View</span>
            </button>
          </div>
        </div>
        {children}
      </div>
    );
  }

  // Mobile full mode (no outer frame, but styled mobile-width)
  if (viewMode === 'fullMobile') {
    return (
      <div className="min-h-screen w-full flex flex-col items-center bg-dark-950 pb-16">
        {/* Floating view toggle */}
        <div className="fixed top-2 right-2 z-50">
          <button
            onClick={() => {
              playClickSound();
              setViewMode('phone');
            }}
            className="p-2 rounded-xl bg-dark-900/90 border border-purple-500/30 text-purple-300 text-xs shadow-lg backdrop-blur-md flex items-center space-x-1 font-mono"
            title="Toggle Phone Frame"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Frame</span>
          </button>
        </div>
        <div className="w-full max-w-md min-h-screen bg-dark-950 flex flex-col shadow-2xl">
          {children}
        </div>
      </div>
    );
  }

  // Default: 'phone' mode with luxury titanium smartphone mockup
  return (
    <div className="min-h-screen py-6 sm:py-10 px-2 sm:px-4 flex flex-col items-center justify-center relative">
      
      {/* Top Device Viewport Switcher Toolbar */}
      <div className="flex items-center space-x-2 mb-6 z-30">
        <div className="flex items-center p-1 rounded-2xl bg-dark-900/90 border border-purple-500/30 shadow-2xl backdrop-blur-md">
          <button
            onClick={() => {
              playClickSound();
              setViewMode('phone');
            }}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-mono transition-all ${
              viewMode === 'phone'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold shadow-glow-violet'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>iPhone Frame</span>
          </button>

          <button
            onClick={() => {
              playClickSound();
              setViewMode('fullMobile');
            }}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-mono transition-all ${
              (viewMode as string) === 'fullMobile'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold shadow-glow-violet'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Clean Mobile</span>
          </button>

          <button
            onClick={() => {
              playClickSound();
              setViewMode('desktop');
            }}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-mono transition-all ${
              (viewMode as string) === 'desktop'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold shadow-glow-violet'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>
        </div>
      </div>

      {/* The Smartphone Device Wrapper */}
      <div className="relative group max-w-[420px] w-full">
        
        {/* Ambient Backlight Glow behind phone */}
        <div className="absolute -inset-4 bg-gradient-to-r from-purple-600/30 via-indigo-600/20 to-purple-600/30 rounded-[58px] blur-2xl opacity-75 pointer-events-none group-hover:opacity-100 transition duration-700"></div>

        {/* Outer Titanium Bezel */}
        <div className="relative rounded-[50px] p-[10px] bg-gradient-to-b from-slate-700 via-slate-800 to-slate-900 shadow-[0_25px_70px_rgba(0,0,0,0.85)] border border-slate-600/40">
          
          {/* Inner Thin Glossy Rim */}
          <div className="rounded-[42px] p-[3px] bg-dark-950 border border-slate-950">
            
            {/* Phone Screen Container */}
            <div className="relative w-full rounded-[38px] bg-dark-950 overflow-hidden border border-purple-500/20 flex flex-col shadow-inner min-h-[780px] max-h-[880px]">
              
              {/* Top iOS Status Bar & Dynamic Island */}
              <div className="relative z-30 pt-3 px-6 pb-2 bg-dark-950/90 backdrop-blur-md flex items-center justify-between text-[11px] font-mono text-slate-300 select-none border-b border-white/5">
                
                {/* Status Time */}
                <span className="font-semibold tracking-tight">{time || '09:41'}</span>

                {/* Dynamic Island Pill */}
                <div className="absolute left-1/2 -translate-x-1/2 top-2.5 h-6 px-3 rounded-full bg-black border border-white/10 flex items-center space-x-2 shadow-lg">
                  <span className={`w-2 h-2 rounded-full ${
                    sessionStatus === 'ACTIVE' 
                      ? 'bg-emerald-400 animate-pulse shadow-glow-emerald' 
                      : 'bg-purple-400'
                  }`} />
                  <span className="text-[10px] font-mono font-medium text-slate-300 tracking-wider">
                    {sessionStatus === 'ACTIVE' ? 'LIVE' : 'SH TRADER'}
                  </span>
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-700"></div>
                </div>

                {/* Signal, WiFi, Battery */}
                <div className="flex items-center space-x-1.5 text-slate-300">
                  <Signal className="w-3 h-3" />
                  <Wifi className="w-3 h-3" />
                  <Battery className="w-3.5 h-3.5 text-emerald-400" />
                </div>
              </div>

              {/* Scrollable Screen Content */}
              <div className="flex-1 overflow-y-auto overflow-x-hidden relative scrollbar-none pb-20">
                {children}
              </div>

              {/* iOS Home Indicator Bar */}
              <div className="absolute bottom-1 left-0 right-0 z-40 pointer-events-none flex justify-center py-1">
                <div className="w-32 h-1 bg-slate-400/50 rounded-full shadow-sm"></div>
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
