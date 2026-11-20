import React from 'react';
import { 
  Zap, 
  Sliders, 
  BarChart2, 
  History, 
  BookOpen 
} from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';

interface MobileBottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenFormulas: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
  onOpenFormulas,
}) => {
  const tabs = [
    { id: 'cockpit', label: 'Trade', icon: Zap },
    { id: 'setup', label: 'Setup', icon: Sliders },
    { id: 'analytics', label: 'Stats', icon: BarChart2 },
    { id: 'history', label: 'History', icon: History },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 max-w-[420px] mx-auto px-4 pb-4 pt-1 pointer-events-auto">
      <nav className="flex items-center justify-around py-2 px-3 rounded-2xl bg-dark-900/90 border border-purple-500/30 backdrop-blur-xl shadow-2xl">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id || (activeTab === 'dashboard' && tab.id === 'cockpit');
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => {
                playClickSound();
                setActiveTab(tab.id);
              }}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all duration-200 relative ${
                isActive
                  ? 'text-purple-300 font-bold scale-105'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className={`p-1 rounded-lg ${isActive ? 'bg-purple-500/20 shadow-glow-violet' : ''}`}>
                <Icon className={`w-5 h-5 ${isActive ? 'text-purple-400' : 'text-slate-400'}`} />
              </div>
              <span className="text-[10px] font-mono mt-0.5 tracking-tight">
                {tab.label}
              </span>
              {isActive && (
                <span className="absolute -bottom-1 w-2 h-0.5 rounded-full bg-purple-400 shadow-glow-violet"></span>
              )}
            </button>
          );
        })}

        {/* Formulas Button */}
        <button
          onClick={() => {
            playClickSound();
            onOpenFormulas();
          }}
          className="flex flex-col items-center justify-center py-1 px-2 text-slate-400 hover:text-purple-300 transition-colors"
          title="Formula Guide"
        >
          <div className="p-1 rounded-lg hover:bg-white/5">
            <BookOpen className="w-5 h-5 text-slate-400" />
          </div>
          <span className="text-[10px] font-mono mt-0.5 tracking-tight text-slate-400">
            Specs
          </span>
        </button>
      </nav>
    </div>
  );
};
