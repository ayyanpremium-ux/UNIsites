let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export const sfxMuted = { value: false };

function tone(
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType,
  gain: number,
  slideTo?: number
) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + start);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + start + dur);
  }
  g.gain.setValueAtTime(0, ac.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.05);
}

function noise(start: number, dur: number, gain: number, freq: number) {
  const ac = audio();
  if (!ac) return;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.8;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(ac.currentTime + start);
}

export const sfx = {
  intro: () => {
    if (sfxMuted.value) return;
    tone(110, 0, 1.6, 'sawtooth', 0.10, 55);
    tone(55, 0.05, 2.2, 'sine', 0.16, 41);
    tone(220, 0.15, 1.2, 'triangle', 0.05, 165);
    noise(0, 1.4, 0.05, 400);
    tone(440, 0.9, 0.5, 'sine', 0.05, 880);
    tone(220, 1.9, 1.4, 'sine', 0.09, 110);
    noise(2.0, 0.7, 0.05, 900);
  },
  hover: () => {
    if (sfxMuted.value) return;
    tone(2100, 0, 0.06, 'sine', 0.025);
  },
  click: () => {
    if (sfxMuted.value) return;
    tone(600, 0, 0.07, 'triangle', 0.06, 900);
  },
  open: () => {
    if (sfxMuted.value) return;
    tone(330, 0, 0.12, 'sine', 0.05, 495);
    tone(660, 0.08, 0.16, 'sine', 0.04, 880);
  },
  close: () => {
    if (sfxMuted.value) return;
    tone(495, 0, 0.1, 'sine', 0.045, 330);
  },
  play: () => {
    if (sfxMuted.value) return;
    tone(523, 0, 0.1, 'sine', 0.05);
    tone(659, 0.07, 0.1, 'sine', 0.05);
    tone(784, 0.14, 0.18, 'sine', 0.06);
  },
};
