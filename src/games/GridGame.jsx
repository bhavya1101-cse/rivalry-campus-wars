import { useEffect, useMemo, useRef, useState } from "react";
import { rng } from "../lib/utils.js";
import { sfx } from "../lib/sound.js";
import { GameHud } from "./GameHud.jsx";

const DURATION = 30000;

// Number Hunt: find and tap 1, 2, 3… in order on a scrambled grid. New grid each time you clear one.
export default function GridGame({ seed, onEnd, onScore, level = 1 }) {
  const L = Math.max(1, Math.min(5, level)) - 1;
  const size = L >= 3 ? 5 : 4;
  const r = useMemo(() => rng("grid-" + seed), [seed]);
  const shuffle = () => {
    const a = Array.from({ length: size * size }, (_, i) => i + 1);
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const [grid, setGrid] = useState(shuffle);
  const [next, setNext] = useState(1);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState(null);
  const [now, setNow] = useState(0);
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

  const tap = (n) => {
    if (done.current) return;
    if (n !== next) {
      setWrong(n);
      sfx.miss();
      setTimeout(() => setWrong(null), 250);
      return;
    }
    sfx.hit(n % 12);
    scoreRef.current += 6 + L;
    if (n === size * size) {
      scoreRef.current += 40;
      sfx.combo(2);
      setGrid(shuffle());
      setNext(1);
    } else setNext(n + 1);
    setScore(scoreRef.current);
    onScore?.(scoreRef.current);
  };

  return (
    <div>
      <GameHud score={score} comboText={`Find ${next}`} remaining={DURATION - now} total={DURATION} color="#38bdf8" />
      <div className="arena flex h-[56vh] max-h-[440px] min-h-[300px] select-none items-center justify-center rounded-[26px] p-5">
        <div className="grid w-full max-w-[340px] gap-2" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
          {grid.map((n) => (
            <button key={n + "-" + grid.join()} onPointerDown={() => tap(n)} disabled={n < next}
              className={`press aspect-square rounded-xl font-display text-xl font-bold transition ${n < next ? "bg-sky-400/15 text-sky-300/40" : wrong === n ? "bg-red-500 text-white" : "bg-white/[0.06] text-white hover:bg-white/10"} disabled:opacity-100`}>
              {n}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
