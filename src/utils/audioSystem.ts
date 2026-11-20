// ============================================================================
// SH TRADER — PREMIUM AUDIO IDENTITY SYSTEM
// Minimal Premium Fintech Audio Architecture
// ============================================================================

export interface AudioSettings {
  masterVolume: number; // 0.0 to 1.0
  isMuted: boolean;
  enableIntro: boolean;
  enableSFX: boolean;
  enableVoice: boolean;
  enableNotifications: boolean;
}

const STORAGE_KEY = 'sh_trader_audio_settings_v1';

const DEFAULT_SETTINGS: AudioSettings = {
  masterVolume: 0.85,
  isMuted: false,
  enableIntro: true,
  enableSFX: true,
  enableVoice: true,
  enableNotifications: true,
};

let currentSettings: AudioSettings = (() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    }
  } catch {
    // Ignore localStorage failures
  }
  return DEFAULT_SETTINGS;
})();

export function getAudioSettings(): AudioSettings {
  return { ...currentSettings };
}

export function saveAudioSettings(settings: Partial<AudioSettings>): AudioSettings {
  currentSettings = { ...currentSettings, ...settings };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentSettings));
  } catch {
    // Ignore
  }
  return { ...currentSettings };
}

// ----------------------------------------------------------------------------
// Audio File Player with Fallback & Volume Control
// ----------------------------------------------------------------------------

const audioCache = new Map<string, HTMLAudioElement>();

function playAudioFile(fileName: string, volumeScale = 1.0): Promise<void> {
  if (currentSettings.isMuted || !currentSettings.enableSFX) {
    return Promise.resolve();
  }

  const effectiveVol = Math.max(0, Math.min(1, currentSettings.masterVolume * volumeScale));
  if (effectiveVol <= 0) return Promise.resolve();

  try {
    let audio = audioCache.get(fileName);
    if (!audio) {
      audio = new Audio(`/audio/${fileName}`);
      audioCache.set(fileName, audio);
    }
    audio.volume = effectiveVol;
    audio.currentTime = 0;
    return audio.play().catch(() => {
      // Handled silently for autoplay policies
    });
  } catch {
    return Promise.resolve();
  }
}

// ----------------------------------------------------------------------------
// Deep Cinematic Male Voice Synthesizer
// ----------------------------------------------------------------------------

let currentUtterance: SpeechSynthesisUtterance | null = null;

function getDeepMaleVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  // Prefer natural, deep male English voices
  const maleKeywords = ['david', 'male', 'george', 'uk english male', 'natural', 'daniel', 'richard'];
  for (const kw of maleKeywords) {
    const found = voices.find(
      (v) => v.lang.startsWith('en') && v.name.toLowerCase().includes(kw)
    );
    if (found) return found;
  }

  // Fallback to first English voice
  return voices.find((v) => v.lang.startsWith('en')) || voices[0] || null;
}

export function speakVoiceLine(text: string, delayMs = 0): Promise<void> {
  if (currentSettings.isMuted || !currentSettings.enableVoice) {
    return Promise.resolve();
  }

  const effectiveVol = Math.max(0, Math.min(1, currentSettings.masterVolume));
  if (effectiveVol <= 0) return Promise.resolve();

  return new Promise((resolve) => {
    setTimeout(() => {
      if (typeof window === 'undefined' || !window.speechSynthesis) {
        resolve();
        return;
      }

      try {
        // Prevent overlapping speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        const voice = getDeepMaleVoice();
        if (voice) utterance.voice = voice;

        // Controlled cinematic male acoustic configuration
        utterance.rate = 0.86; // Controlled, deliberate pace
        utterance.pitch = 0.72; // Deep authoritative pitch
        utterance.volume = effectiveVol;

        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();

        currentUtterance = utterance;
        window.speechSynthesis.speak(utterance);
      } catch {
        resolve();
      }
    }, delayMs);
  });
}

// ----------------------------------------------------------------------------
// Public Audio API
// ----------------------------------------------------------------------------

export function playWinAudio() {
  playAudioFile('win.mp3', 0.95);
}

export function playLossAudio() {
  playAudioFile('loss.mp3', 0.9);
}

export function playNotificationAudio() {
  if (!currentSettings.enableNotifications) return;
  playAudioFile('notification.mp3', 0.85);
}

export function playTargetAchievedAudio() {
  playAudioFile('target-achieved.mp3', 1.0);
}

export function playSessionEndedAudio() {
  playAudioFile('session-ended.mp3', 0.9);
}

export function playClickAudio() {
  if (currentSettings.isMuted || !currentSettings.enableSFX) return;
  playAudioFile('notification.mp3', 0.3);
}

// Voice Announcements
export const voiceAnnouncements = {
  sessionStarted: () => speakVoiceLine('Trading session started.', 100),
  targetAchieved: () => speakVoiceLine('Profit target achieved.', 300),
  stopLossReached: () => speakVoiceLine('Session risk limit reached.', 200),
  sessionCompleted: () => speakVoiceLine('Trading session completed.', 200),
  newRecommendation: () => speakVoiceLine('New stake calculated.', 150),
};

// ----------------------------------------------------------------------------
// Cinematic Brand Intro Sequence (8-10 Seconds)
// 0–2 sec: Deep cinematic bass impact
// 2–4 sec: Subtle rising electronic atmosphere
// 4–6 sec: Deep male voice announcement
// 6–8 sec: Premium logo-reveal impact
// 8–10 sec: Soft electronic tail
// ----------------------------------------------------------------------------

export function playCinematicIntro(onComplete?: () => void): () => void {
  if (currentSettings.isMuted || !currentSettings.enableIntro) {
    onComplete?.();
    return () => {};
  }

  let cancelled = false;

  // 1. Play synthesized intro soundscape
  playAudioFile('intro.mp3', 1.0);

  // 2. Timed voiceover script at 3.6s into the atmospheric rise
  const voiceTimeout = setTimeout(() => {
    if (cancelled) return;
    speakVoiceLine('Welcome to SH TRADER. Precision. Discipline. Control. Trade with intelligence.');
  }, 3600);

  // 3. Complete callback at 8.8 seconds
  const endTimeout = setTimeout(() => {
    if (cancelled) return;
    onComplete?.();
  }, 8800);

  return () => {
    cancelled = true;
    clearTimeout(voiceTimeout);
    clearTimeout(endTimeout);
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };
}
