// Tiny synthesized sound effects (no audio files needed).
let ctx;
let muted = localStorage.getItem("rivalry-muted") === "1";

export const isMuted = () => muted;
export const setMuted = (m) => {
  muted = m;
  localStorage.setItem("rivalry-muted", m ? "1" : "0");
};

function tone(freq, dur = 0.08, type = "sine", vol = 0.08, when = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, ctx.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + when);
    o.stop(ctx.currentTime + when + dur + 0.02);
  } catch {
    /* audio not available */
  }
}

export const sfx = {
  hit: (combo = 0) => tone(520 + Math.min(combo, 12) * 40, 0.07, "triangle"),
  miss: () => tone(160, 0.12, "sawtooth", 0.05),
  tick: () => tone(880, 0.05, "square", 0.03),
  go: () => tone(1046, 0.18, "triangle", 0.09),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, "triangle", 0.08, i * 0.1)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.2, "sine", 0.07, i * 0.12)),
  alarm: () => [880, 660, 880, 660].forEach((f, i) => tone(f, 0.14, "square", 0.05, i * 0.16)),
  claim: () => [784, 1046].forEach((f, i) => tone(f, 0.12, "triangle", 0.08, i * 0.08)),
  flash: (i) => tone([330, 392, 440, 494, 523, 587, 659, 698, 784][i % 9], 0.22, "sine", 0.08),
};
