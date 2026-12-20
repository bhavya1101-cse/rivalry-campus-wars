// Synthesized arcade + iOS-style sound effects (no audio files needed).
let ctx;
let muted = localStorage.getItem("rivalry-muted") === "1";
const listeners = new Set();

export const isMuted = () => muted;
export const setMuted = (m) => {
  muted = m;
  localStorage.setItem("rivalry-muted", m ? "1" : "0");
  listeners.forEach((fn) => fn(m));
};
export const onMuteChange = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** Browsers only allow audio after a user gesture: unlock it on the first tap/key. */
export function unlockAudio() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== "running") ctx.resume();
    const b = ctx.createBuffer(1, 1, 22050);
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.connect(ctx.destination);
    s.start(0);
  } catch {
    /* audio unavailable */
  }
}

function ac() {
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.08, type = "sine", vol = 0.08, when = 0, slideTo = null) {
  if (muted) return;
  try {
    const c = ac();
    const o = c.createOscillator();
    const g = c.createGain();
    const t0 = c.currentTime + when;
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol * 1.6, t0 + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.03);
  } catch {
    /* audio unavailable */
  }
}

function noise(dur = 0.2, vol = 0.12, when = 0) {
  if (muted) return;
  try {
    const c = ac();
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    const g = c.createGain();
    src.buffer = buf;
    g.gain.value = vol;
    src.connect(g).connect(c.destination);
    src.start(c.currentTime + when);
  } catch {
    /* audio unavailable */
  }
}

export const sfx = {
  tap: () => tone(1800, 0.025, "sine", 0.05),
  hit: (combo = 0) => tone(520 + Math.min(combo, 16) * 45, 0.07, "triangle", 0.08),
  combo: (level) => [0, 1, 2].forEach((i) => tone(660 + level * 120 + i * 180, 0.08, "triangle", 0.07, i * 0.05)),
  miss: () => tone(170, 0.12, "sawtooth", 0.05),
  bomb: () => {
    noise(0.35, 0.18);
    tone(110, 0.35, "sawtooth", 0.08, 0, 40);
  },
  tick: () => tone(880, 0.05, "square", 0.03),
  pulse: () => tone(220, 0.06, "square", 0.04),
  glitch: () => [0, 1, 2, 3].forEach((i) => tone(200 + Math.random() * 1200, 0.04, "square", 0.04, i * 0.04)),
  go: () => tone(1046, 0.18, "triangle", 0.09),
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.18, "triangle", 0.08, i * 0.09)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.22, "sine", 0.07, i * 0.13)),
  alarm: () => [880, 660, 880, 660].forEach((f, i) => tone(f, 0.14, "square", 0.05, i * 0.16)),
  siren: () => [0, 1, 2].forEach((i) => tone(600, 0.32, "sawtooth", 0.05, i * 0.34, 1200)),
  claim: () => [784, 1046, 1318].forEach((f, i) => tone(f, 0.12, "triangle", 0.08, i * 0.07)),
  coin: () => [988, 1318].forEach((f, i) => tone(f, 0.1, "square", 0.04, i * 0.07)),
  flash: (i) => tone([330, 392, 440, 494, 523, 587, 659, 698, 784][i % 9], 0.22, "sine", 0.08),
};
