import { useGame } from '../store';

// All sounds are synthesized with WebAudio, so there are no audio files to license.
let ctx: AudioContext | null = null;
const audio = () => {
  if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
};

const tone = (freq: number, start: number, dur: number, type: OscillatorType, gain: number, endFreq?: number) => {
  const a = audio();
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, a.currentTime + start);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, a.currentTime + start + dur);
  g.gain.setValueAtTime(0.0001, a.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, a.currentTime + start + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + dur);
  osc.connect(g).connect(a.destination);
  osc.start(a.currentTime + start);
  osc.stop(a.currentTime + start + dur + 0.02);
};

const noise = (dur: number, gain: number, filterFreq: number, type: BiquadFilterType = 'bandpass', attack = 0.004, q = 1) => {
  const a = audio();
  const buffer = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buffer;
  const filter = a.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFreq;
  filter.Q.value = q;
  const g = a.createGain();
  const t = a.currentTime;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(a.destination);
  src.start(t);
  src.stop(t + dur + 0.02);
};

const SOUNDS = {
  // A soft paper rasp lifting off the backing.
  peel: () => noise(0.2, 0.05, 2600, 'bandpass', 0.04, 0.6),
  // A muffled thumb press: low, short and quiet.
  stick: () => { noise(0.08, 0.06, 700, 'lowpass', 0.006, 0.5); tone(150, 0, 0.06, 'sine', 0.02, 120); },
  click: () => { tone(1900, 0, 0.04, 'square', 0.05); tone(950, 0.015, 0.07, 'sine', 0.18); },
  chime: () => { tone(1320, 0, 0.6, 'sine', 0.08); tone(1980, 0.05, 0.5, 'sine', 0.05); },
  pop: () => tone(520, 0, 0.12, 'sine', 0.12, 880),
  celebrate: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.5, 'triangle', 0.09)),
};

export type SoundName = keyof typeof SOUNDS;

export const play = (name: SoundName) => {
  if (!useGame.getState().sound) return;
  try {
    SOUNDS[name]();
  } catch {
    // Audio can fail before the first user gesture; silence is fine.
  }
};
