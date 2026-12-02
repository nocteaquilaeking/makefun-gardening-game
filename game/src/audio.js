// Verdant Vale — audio: every sound is a WebAudio synth, no audio files.
// One job: bleeps, splashes, chimes and a gentle pentatonic music loop.

let ctx = null;
let musicTimer = null;
let musicStep = 0;

/** Lazily create the AudioContext on the first user gesture. */
export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  try {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, freq) {
  if (!ctx) return;
  const t0 = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(t0);
}

/** Play one named effect. Muted state is checked by the caller. */
export function playSound(name) {
  if (!ctx) return;
  if (name === 'click') tone(660, 0.07, 'sine', 0.12);
  else if (name === 'till') { noiseBurst(0.12, 0.2, 500); tone(140, 0.12, 'triangle', 0.15, 0, 90); }
  else if (name === 'plant') { tone(420, 0.09, 'sine', 0.15, 0, 300); tone(620, 0.1, 'sine', 0.1, 0.06); }
  else if (name === 'water') noiseBurst(0.35, 0.18, 1400);
  else if (name === 'harvest') { tone(523, 0.12, 'sine', 0.16); tone(659, 0.12, 'sine', 0.16, 0.08); tone(784, 0.18, 'sine', 0.16, 0.16); }
  else if (name === 'coin') { tone(988, 0.1, 'sine', 0.14); tone(1319, 0.22, 'sine', 0.14, 0.07); }
  else if (name === 'error') tone(180, 0.15, 'square', 0.08, 0, 120);
  else if (name === 'day') { tone(392, 0.15, 'sine', 0.14); tone(523, 0.15, 'sine', 0.14, 0.12); tone(659, 0.25, 'sine', 0.14, 0.24); }
  else if (name === 'season') { tone(523, 0.2, 'triangle', 0.14); tone(659, 0.2, 'triangle', 0.14, 0.15); tone(784, 0.2, 'triangle', 0.14, 0.3); tone(1047, 0.35, 'triangle', 0.14, 0.45); }
}

// A slow pentatonic lullaby: C major pentatonic, one soft note per beat.
const MELODY = [523, 587, 659, 784, 880, 784, 659, 587, 523, 659, 784, 659, 587, 523, 440, 523];

export function startMusic() {
  if (!ctx || musicTimer) return;
  musicTimer = setInterval(() => {
    if (!ctx) return;
    const note = MELODY[musicStep % MELODY.length];
    musicStep += 1;
    tone(note, 0.9, 'sine', 0.045);
    if (musicStep % 4 === 1) tone(note / 2, 1.4, 'triangle', 0.03);
  }, 420);
}

export function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}
