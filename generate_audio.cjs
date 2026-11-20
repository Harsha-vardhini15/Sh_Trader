const fs = require('fs');
const path = require('path');

function createWavBuffer(sampleRate, duration, sampleGenerator) {
  const numSamples = Math.floor(sampleRate * duration);
  const blockAlign = 2; // 16-bit mono
  const byteRate = sampleRate * blockAlign;
  const dataSize = numSamples * blockAlign;
  const buffer = Buffer.alloc(44 + dataSize);

  // RIFF identifier
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);

  // 'fmt ' chunk
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // subchunk1size (16 for PCM)
  buffer.writeUInt16LE(1, 20);  // audioFormat (1 for PCM)
  buffer.writeUInt16LE(1, 22);  // numChannels (1 for Mono)
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(16, 34); // bitsPerSample

  // 'data' chunk
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    let sample = sampleGenerator(t, duration, i);
    sample = Math.max(-1, Math.min(1, sample));
    const intSample = Math.floor(sample * 32767);
    buffer.writeInt16LE(intSample, 44 + i * 2);
  }

  return buffer;
}

const sampleRate = 44100;
const audioDir = path.join(__dirname, 'public', 'audio');

// 1. WIN Sound (0.8–1.2s)
// Two ascending glassy electronic tones followed by a soft bass confirmation.
const winBuffer = createWavBuffer(sampleRate, 1.0, (t, dur) => {
  let val = 0;
  // Tone 1: Glassy electronic sine (880Hz / A5) for 0.0 - 0.25s
  if (t < 0.25) {
    const env = Math.exp(-t * 12);
    val += Math.sin(2 * Math.PI * 880 * t) * env * 0.45;
    val += Math.sin(2 * Math.PI * 1760 * t) * env * 0.15; // glassy harmonic
  }
  // Tone 2: Ascending tone (1318.5Hz / E6) for 0.18 - 0.55s
  if (t >= 0.18 && t < 0.6) {
    const dt = t - 0.18;
    const env = Math.exp(-dt * 9);
    val += Math.sin(2 * Math.PI * 1318.51 * dt) * env * 0.5;
    val += Math.sin(2 * Math.PI * 2637 * dt) * env * 0.18;
  }
  // Soft bass confirmation (110Hz -> 82Hz sub-bass) from 0.35s to 1.0s
  if (t >= 0.32) {
    const dt = t - 0.32;
    const env = Math.exp(-dt * 4.5);
    const freq = 110 - dt * 28;
    val += Math.sin(2 * Math.PI * freq * dt) * env * 0.55;
  }
  return val;
});
fs.writeFileSync(path.join(audioDir, 'win.mp3'), winBuffer);

// 2. LOSS Sound (0.8–1.2s)
// Controlled low-frequency impact and short descending digital tone.
const lossBuffer = createWavBuffer(sampleRate, 1.0, (t, dur) => {
  let val = 0;
  // Low-frequency impact (85Hz down to 42Hz)
  if (t < 0.75) {
    const env = Math.exp(-t * 5.5);
    const freq = 85 - t * 45;
    val += Math.sin(2 * Math.PI * freq * t) * env * 0.65;
    // Controlled subtle saturation
    val = Math.tanh(val * 1.4);
  }
  // Short descending digital tone (440Hz -> 220Hz)
  if (t < 0.4) {
    const env = Math.exp(-t * 10);
    const freq = 440 - t * 500;
    val += Math.sin(2 * Math.PI * Math.max(180, freq) * t) * env * 0.25;
  }
  return val;
});
fs.writeFileSync(path.join(audioDir, 'loss.mp3'), lossBuffer);

// 3. Notification Sound (0.3–0.6s)
// Clean, soft two-tone digital notification.
const notifBuffer = createWavBuffer(sampleRate, 0.45, (t, dur) => {
  let val = 0;
  // Tone 1: 587.33Hz (D5)
  if (t < 0.2) {
    const env = Math.exp(-t * 18);
    val += Math.sin(2 * Math.PI * 587.33 * t) * env * 0.4;
  }
  // Tone 2: 880Hz (A5)
  if (t >= 0.12) {
    const dt = t - 0.12;
    const env = Math.exp(-dt * 14);
    val += Math.sin(2 * Math.PI * 880 * dt) * env * 0.45;
  }
  return val;
});
fs.writeFileSync(path.join(audioDir, 'notification.mp3'), notifBuffer);

// 4. Target Achieved Sound (2.0s)
// Harmonic cinematic swell with subtle glass resonance
const targetBuffer = createWavBuffer(sampleRate, 2.0, (t, dur) => {
  let val = 0;
  // Sub-bass foundation 65Hz
  const subEnv = Math.exp(-t * 2.2);
  val += Math.sin(2 * Math.PI * 65 * t) * subEnv * 0.45;

  // Chord tones: C5, E5, G5, B5, C6 staggered
  const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
  notes.forEach((freq, idx) => {
    const start = idx * 0.12;
    if (t >= start) {
      const dt = t - start;
      const env = Math.exp(-dt * 3.5);
      val += Math.sin(2 * Math.PI * freq * dt) * env * 0.18;
    }
  });
  return val;
});
fs.writeFileSync(path.join(audioDir, 'target-achieved.mp3'), targetBuffer);

// 5. Session Ended Sound (1.2s)
// Subtle descending terminal shutdown tone
const endBuffer = createWavBuffer(sampleRate, 1.2, (t, dur) => {
  let val = 0;
  const env = Math.exp(-t * 3.8);
  const freq = 330 - t * 160;
  val += Math.sin(2 * Math.PI * Math.max(60, freq) * t) * env * 0.4;
  return val;
});
fs.writeFileSync(path.join(audioDir, 'session-ended.mp3'), endBuffer);

// 6. Cinematic Intro Sound (8.5s)
// 0–2 sec: Deep cinematic bass impact
// 2–4 sec: Subtle rising electronic atmosphere
// 4–6 sec: Sub-bass resonance during voiceover window
// 6–8 sec: Premium logo-reveal impact
// 8–10 sec: Soft electronic tail
const introBuffer = createWavBuffer(sampleRate, 8.5, (t, dur) => {
  let val = 0;

  // 0-2s: Deep cinematic bass impact
  if (t < 2.5) {
    const env = Math.exp(-t * 1.8);
    const subFreq = 55 - t * 12;
    val += Math.sin(2 * Math.PI * Math.max(35, subFreq) * t) * env * 0.7;
    // Transient click
    if (t < 0.05) {
      val += (Math.random() * 2 - 1) * Math.exp(-t * 90) * 0.3;
    }
  }

  // 2-4s: Subtle rising electronic atmosphere
  if (t >= 1.5 && t < 4.5) {
    const dt = t - 1.5;
    const riseEnv = (dt / 3.0) * (dt < 2.5 ? 1 : Math.exp(-(dt - 2.5) * 4));
    const sweepFreq = 120 + Math.pow(dt / 3.0, 2) * 360;
    val += Math.sin(2 * Math.PI * sweepFreq * dt) * riseEnv * 0.22;
    // Texture harmonic
    val += Math.sin(2 * Math.PI * (sweepFreq * 1.5) * dt) * riseEnv * 0.08;
  }

  // 4-6s: Sub-bass background pad
  if (t >= 3.5 && t < 6.5) {
    const dt = t - 3.5;
    const padEnv = 0.15 * Math.sin((Math.PI * dt) / 3.0);
    val += Math.sin(2 * Math.PI * 65.41 * t) * padEnv; // C2 drone
  }

  // 6-8s: Premium logo-reveal impact
  if (t >= 6.0) {
    const dt = t - 6.0;
    const revealEnv = Math.exp(-dt * 2.0);
    // Sub impact
    val += Math.sin(2 * Math.PI * 45 * dt) * revealEnv * 0.6;
    // High shimmer / crystal reveal
    val += Math.sin(2 * Math.PI * 1760 * dt) * Math.exp(-dt * 8) * 0.25;
    val += Math.sin(2 * Math.PI * 2637 * dt) * Math.exp(-dt * 10) * 0.15;
  }

  return val;
});
fs.writeFileSync(path.join(audioDir, 'intro.mp3'), introBuffer);

console.log('All 6 audio assets successfully created in public/audio/');
