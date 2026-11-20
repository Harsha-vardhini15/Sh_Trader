import React, { useEffect, useState } from 'react';
import { Volume2, FastForward } from 'lucide-react';
import { playCinematicIntro } from '../utils/audioSystem';

interface CinematicIntroOverlayProps {
  onFinished: () => void;
}

export const CinematicIntroOverlay: React.FC<CinematicIntroOverlayProps> = ({ onFinished }) => {
  const [stage, setStage] = useState<number>(0);
  // Stage 0: 0-2s (Deep Bass Impact)
  // Stage 1: 2-4s (Rising Electronic Atmosphere)
  // Stage 2: 4-6s (Voice Announcement: Precision. Discipline. Control.)
  // Stage 3: 6-8s (Logo Reveal Impact)
  // Stage 4: 8-8.5s (Transition to Terminal)

  useEffect(() => {
    // Start audio sequence
    const cancelAudio = playCinematicIntro(() => {
      onFinished();
    });

    const t1 = setTimeout(() => setStage(1), 2000);
    const t2 = setTimeout(() => setStage(2), 3800);
    const t3 = setTimeout(() => setStage(3), 6000);
    const t4 = setTimeout(() => {
      setStage(4);
      setTimeout(onFinished, 900);
    }, 8200);

    return () => {
      cancelAudio();
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onFinished]);

  return (
    <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050408] transition-opacity duration-700 ${
      stage === 4 ? 'opacity-0 pointer-events-none' : 'opacity-100'
    }`}>
      
      {/* Background radial atmosphere */}
      <div className="absolute inset-0 bg-cyber-grid opacity-30 pointer-events-none"></div>
      <div className={`absolute w-[600px] h-[600px] rounded-full blur-[140px] pointer-events-none transition-all duration-1000 ${
        stage >= 1 ? 'bg-purple-600/25 scale-110' : 'bg-transparent scale-75'
      }`}></div>

      {/* Skip Button */}
      <button
        onClick={onFinished}
        className="absolute top-6 right-6 z-50 flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-dark-900/80 hover:bg-dark-800 border border-purple-500/30 text-xs font-mono text-purple-300 hover:text-white transition-all shadow-lg"
      >
        <span>Skip Intro</span>
        <FastForward className="w-3.5 h-3.5" />
      </button>

      {/* Main Visual Sequence */}
      <div className="relative flex flex-col items-center text-center px-4 max-w-lg z-10">
        
        {/* Logo Reveal at Stage 3 */}
        <div className={`relative mb-6 transition-all duration-700 ${
          stage >= 3 
            ? 'scale-100 opacity-100 drop-shadow-[0_0_50px_rgba(168,85,247,0.7)]' 
            : stage >= 1 
              ? 'scale-90 opacity-40' 
              : 'scale-75 opacity-0'
        }`}>
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-black border border-purple-500/50 p-1 overflow-hidden shadow-glow-violet">
            <img 
              src="/sh_trader_logo.jpg" 
              alt="SH TRADER" 
              className="w-full h-full object-cover scale-105"
            />
          </div>
          {stage >= 3 && (
            <div className="absolute -inset-4 bg-purple-500/30 rounded-full blur-2xl animate-ping opacity-60 pointer-events-none"></div>
          )}
        </div>

        {/* Title & Animated Voice Words */}
        <div className="space-y-3 font-display">
          <h1 className={`text-3xl sm:text-4xl font-extrabold tracking-tight transition-all duration-500 ${
            stage >= 1 
              ? 'opacity-100 translate-y-0 text-white' 
              : 'opacity-0 translate-y-4'
          }`}>
            SH TRADER
          </h1>

          {/* Voiceover Script Words */}
          <div className="min-h-[50px] flex items-center justify-center">
            {stage === 0 && (
              <span className="font-mono text-xs text-purple-400 tracking-widest uppercase animate-pulse">
                INITIALIZING TERMINAL AUDIO...
              </span>
            )}
            {stage === 1 && (
              <span className="font-mono text-xs text-slate-400 tracking-widest uppercase animate-fadeIn">
                ESTABLISHING SECURE PROTOCOL
              </span>
            )}
            {stage >= 2 && (
              <div className="flex flex-col items-center space-y-1 animate-fadeIn">
                <p className="font-mono text-sm sm:text-base font-semibold text-purple-300 tracking-wide">
                  "Precision. Discipline. Control."
                </p>
                <p className="text-xs font-mono text-emerald-400 font-medium">
                  Trade with intelligence.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Cinematic Progress Bar */}
        <div className="w-48 sm:w-64 h-1 bg-dark-900 rounded-full overflow-hidden mt-8 border border-white/10">
          <div 
            className="h-full bg-gradient-to-r from-purple-500 via-indigo-400 to-emerald-400 rounded-full transition-all ease-linear"
            style={{ width: `${Math.min(100, (stage / 3.5) * 100)}%` }}
          ></div>
        </div>

      </div>

    </div>
  );
};
