// Sonidos del gusómetro sintetizados con Web Audio: no necesitan archivos.

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function unlockAudio() {
  audio();
}

function tone(
  freq: number,
  start: number,
  duration: number,
  type: OscillatorType,
  volume: number,
  endFreq?: number,
) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function noise(start: number, duration: number, volume: number, filter: BiquadFilterType, freq: number) {
  const ac = audio();
  if (!ac) return;
  const length = Math.floor(ac.sampleRate * duration);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const biquad = ac.createBiquadFilter();
  biquad.type = filter;
  biquad.frequency.value = freq;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  src.connect(biquad).connect(gain).connect(ac.destination);
  src.start(start);
}

export function playPop(level: number) {
  const ac = audio();
  if (!ac) return;
  const base = 320 + level * 700;
  tone(base, ac.currentTime, 0.12, "sine", 0.25, base * 1.6);
}

export function playCoin() {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  const detune = 1 + (Math.random() - 0.5) * 0.08;
  tone(988 * detune, t, 0.07, "square", 0.08);
  tone(1319 * detune, t + 0.07, 0.32, "square", 0.08);
}

export function playDing() {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  [1568, 2093, 2637].forEach((f, i) => tone(f, t + i * 0.06, 0.6, "triangle", 0.18));
}

export function playAlarm() {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  for (let i = 0; i < 3; i++) {
    tone(660, t + i * 0.3, 0.15, "sawtooth", 0.08, 990);
    tone(990, t + i * 0.3 + 0.15, 0.15, "sawtooth", 0.08, 660);
  }
}

export function playCrack() {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  noise(t, 0.35, 0.5, "highpass", 2500);
  tone(180, t, 0.4, "triangle", 0.3, 50);
}

export function playLever() {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  noise(t, 0.18, 0.25, "bandpass", 900);
  tone(140, t + 0.12, 0.2, "square", 0.12, 90);
}

export function playBoom() {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  noise(t, 1.6, 0.9, "lowpass", 600);
  tone(130, t, 1.4, "sine", 0.8, 32);
  [523, 659, 784, 1047, 1319].forEach((f, i) =>
    tone(f, t + 0.25 + i * 0.11, 0.9, "triangle", 0.16),
  );
  [1047, 1319, 1568].forEach((f) => tone(f, t + 0.9, 1.6, "triangle", 0.12));
}
