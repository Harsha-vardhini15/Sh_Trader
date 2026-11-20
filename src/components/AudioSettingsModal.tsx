import React, { useState } from 'react';
import { 
  X, 
  Volume2, 
  VolumeX, 
  Play, 
  Sparkles, 
  Sliders, 
  Check, 
  Mic, 
  Bell, 
  Radio 
} from 'lucide-react';
import { 
  getAudioSettings, 
  saveAudioSettings, 
  AudioSettings, 
  playWinAudio, 
  playLossAudio, 
  playNotificationAudio, 
  playTargetAchievedAudio, 
  voiceAnnouncements,
  playClickAudio
} from '../utils/audioSystem';

interface AudioSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AudioSettingsModal: React.FC<AudioSettingsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const [settings, setSettings] = useState<AudioSettings>(getAudioSettings());

  const updateSetting = <K extends keyof AudioSettings>(key: K, value: AudioSettings[K]) => {
    const updated = saveAudioSettings({ [key]: value });
    setSettings(updated);
    playClickAudio();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md rounded-3xl p-6 bg-dark-900 border border-purple-500/30 shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-white">
                Audio Identity Settings
              </h3>
              <p className="text-xs font-mono text-slate-400">
                Minimal Premium Fintech Sound Engine
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              playClickAudio();
              onClose();
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Master Controls */}
        <div className="space-y-4 font-mono text-xs">
          
          {/* Master Volume Slider */}
          <div className="p-3.5 rounded-2xl bg-dark-950/80 border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-300 font-bold flex items-center space-x-1.5">
                {settings.isMuted ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4 text-purple-400" />}
                <span>Master Volume</span>
              </span>
              <span className="text-purple-300 font-bold">
                {settings.isMuted ? 'Muted' : `${Math.round(settings.masterVolume * 100)}%`}
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              disabled={settings.isMuted}
              value={settings.masterVolume}
              onChange={(e) => updateSetting('masterVolume', Number(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer disabled:opacity-40"
            />

            <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
              <span className="text-slate-400 text-[11px]">Mute All Audio</span>
              <button
                onClick={() => updateSetting('isMuted', !settings.isMuted)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  settings.isMuted 
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' 
                    : 'bg-dark-850 text-slate-300 hover:text-white border border-white/10'
                }`}
              >
                {settings.isMuted ? 'Unmute' : 'Mute'}
              </button>
            </div>
          </div>

          {/* Individual Audio Toggles */}
          <div className="space-y-2">
            
            {/* 1. Cinematic Intro Audio */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-dark-950/60 border border-white/5">
              <div>
                <span className="text-slate-200 font-semibold block">Cinematic Brand Intro</span>
                <span className="text-[10px] text-slate-500">8–10 sec entry soundscape & voiceover</span>
              </div>
              <input
                type="checkbox"
                checked={settings.enableIntro}
                onChange={(e) => updateSetting('enableIntro', e.target.checked)}
                className="w-4 h-4 accent-purple-500 cursor-pointer"
              />
            </div>

            {/* 2. Trading Sound Effects */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-dark-950/60 border border-white/5">
              <div>
                <span className="text-slate-200 font-semibold block">Trading Sound Effects</span>
                <span className="text-[10px] text-slate-500">Ascending WIN tone & low-freq LOSS impact</span>
              </div>
              <input
                type="checkbox"
                checked={settings.enableSFX}
                onChange={(e) => updateSetting('enableSFX', e.target.checked)}
                className="w-4 h-4 accent-purple-500 cursor-pointer"
              />
            </div>

            {/* 3. Deep Male Voice Announcements */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-dark-950/60 border border-white/5">
              <div>
                <span className="text-slate-200 font-semibold block">Voice Announcements</span>
                <span className="text-[10px] text-slate-500">Deep cinematic male announcements</span>
              </div>
              <input
                type="checkbox"
                checked={settings.enableVoice}
                onChange={(e) => updateSetting('enableVoice', e.target.checked)}
                className="w-4 h-4 accent-purple-500 cursor-pointer"
              />
            </div>

            {/* 4. Notification Tones */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-dark-950/60 border border-white/5">
              <div>
                <span className="text-slate-200 font-semibold block">Notification Chimes</span>
                <span className="text-[10px] text-slate-500">Soft two-tone digital notifications</span>
              </div>
              <input
                type="checkbox"
                checked={settings.enableNotifications}
                onChange={(e) => updateSetting('enableNotifications', e.target.checked)}
                className="w-4 h-4 accent-purple-500 cursor-pointer"
              />
            </div>

          </div>

          {/* Sound Testing Playground */}
          <div className="pt-2">
            <span className="text-[10px] font-mono text-purple-400 uppercase tracking-wider block mb-2 font-bold">
              Test Audio Assets
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => playWinAudio()}
                className="flex items-center justify-center space-x-1.5 py-2 px-2.5 rounded-lg bg-emerald-950/30 hover:bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 text-[11px] transition-all"
              >
                <Play className="w-3 h-3 text-emerald-400" />
                <span>Test WIN Sound</span>
              </button>

              <button
                type="button"
                onClick={() => playLossAudio()}
                className="flex items-center justify-center space-x-1.5 py-2 px-2.5 rounded-lg bg-rose-950/30 hover:bg-rose-950/50 border border-rose-500/30 text-rose-300 text-[11px] transition-all"
              >
                <Play className="w-3 h-3 text-rose-400" />
                <span>Test LOSS Sound</span>
              </button>

              <button
                type="button"
                onClick={() => playNotificationAudio()}
                className="flex items-center justify-center space-x-1.5 py-2 px-2.5 rounded-lg bg-purple-950/30 hover:bg-purple-950/50 border border-purple-500/30 text-purple-300 text-[11px] transition-all"
              >
                <Play className="w-3 h-3 text-purple-400" />
                <span>Test Notification</span>
              </button>

              <button
                type="button"
                onClick={() => voiceAnnouncements.sessionStarted()}
                className="flex items-center justify-center space-x-1.5 py-2 px-2.5 rounded-lg bg-indigo-950/30 hover:bg-indigo-950/50 border border-indigo-500/30 text-indigo-300 text-[11px] transition-all"
              >
                <Mic className="w-3 h-3 text-indigo-400" />
                <span>Test Voice Line</span>
              </button>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="mt-5 pt-3 border-t border-white/10 flex justify-end">
          <button
            onClick={() => {
              playClickAudio();
              onClose();
            }}
            className="py-2 px-5 rounded-xl font-mono text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white transition-all shadow-glow-violet"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
