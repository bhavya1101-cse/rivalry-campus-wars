import { useEffect, useMemo, useRef, useState } from "react";
import { rng } from "../lib/utils.js";
import { sfx } from "../lib/sound.js";
import { GameHud } from "./GameHud.jsx";

const DURATION = 25000;
const COLORS = [
  { name: "RED", hex: "#ef4444" },
  { name: "BLUE", hex: "#3b82f6" },
  { name: "GREEN", hex: "#22c55e" },
  { name: "YELLOW", hex: "#facc15" },
];

// Color Trap: tap the INK colour of the word, not what the word says.
export default function ColorGame({ seed, onEnd, onScore, level = 1 }) {
  const L = Math.max(1, Math.min(5, level)) - 1;
  const qs = useMemo(() => {
    const r = rng("color-" + seed);
    return Array.from({ length: 150 }, () => {
      const word = Math.floor(r() * 4);
      let ink = Math.floor(r() * 4);
      if (r() < 0.75 + L * 0.04) while (ink === word) ink = Math.floor(r() * 4);
      return { word, ink, shuffle: r() < L * 0.2 };
    });
  }, [seed, L]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [now, setNow] = useState(0);
  const [flash, setFlash] = useState(null);
  const start = useRef(performance.now());
  const scoreRef = useRef(0);
  const done = useRef(false);

  useEffect(() => {
    let raf;
    const loop = () => {
      const e = performance.now() - start.current;
      setNow(e);
      if (e >= DURATION) {
        if (!done.current) {
          done.current = true;
          onEnd(scoreRef.current);
        }
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const q = qs[i] || qs[0];
  const order = q.shuffle ? [2, 0, 3, 1] : [0, 1, 2, 3];

  const answer = (c) => {
    if (done.current) return;
    if (c === q.ink) {
      scoreRef.current += 10 + Math.min(streak, 10) * 2;
      setStreak((s) => s + 1);
      sfx.hit(streak);
      setFlash("ok");
    } else {
      scoreRef.current = Math.max(0, scoreRef.current - 10);
      setStreak(0);
      sfx.miss();
      setFlash("bad");
    }
    setScore(scoreRef.current);
    onScore?.(scoreRef.current);
    setI((n) => n + 1);
  };

  return (
    <div>
      <GameHud score={score} combo={streak} remaining={DURATION - now} total={DURATION} color="#facc15" />
      <div className={`arena flex h-[56vh] max-h-[440px] min-h-[300px] select-none flex-col items-center justify-center gap-8 rounded-[26px] p-6 ${flash === "bad" ? "shake" : ""}`} key={i}>
        <p className="text-sm text-white/50">Tap the colour of the INK</p>
        <p className="rise font-display text-6xl font-black tracking-wider" style={{ color: COLORS[q.ink].hex }}>{COLORS[q.word].name}</p>
        <div className="grid w-full max-w-sm grid-cols-2 gap-3">
          {order.map((c) => (
            <button key={c} onPointerDown={() => answer(c)} className="press rounded-2xl border border-white/10 bg-white/[0.05] py-4 text-sm font-bold text-white">
              <span className="mr-2 inline-block h-3 w-3 rounded-full align-middle" style={{ background: COLORS[c].hex }} />
              {COLORS[c].name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
