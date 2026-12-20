import { useEffect, useMemo, useRef, useState } from "react";
import { rng } from "../lib/utils.js";
import { sfx } from "../lib/sound.js";
import { GameHud } from "./GameHud.jsx";

const DURATION = 30000;

function makeQuestion(r, level) {
  const kind = level < 4 ? 0 : level < 10 ? Math.floor(r() * 2) : Math.floor(r() * 3);
  const make = () => {
    if (kind === 0) {
      const a = 2 + Math.floor(r() * (10 + level * 3));
      const b = 2 + Math.floor(r() * (10 + level * 3));
      return { text: `${a} + ${b}`, value: a + b };
    }
    if (kind === 1) {
      const a = 2 + Math.floor(r() * 12);
      const b = 2 + Math.floor(r() * 12);
      return { text: `${a} × ${b}`, value: a * b };
    }
    const a = 20 + Math.floor(r() * 80);
    const b = 2 + Math.floor(r() * 9);
    const c = 1 + Math.floor(r() * 20);
    return { text: `${a} − ${b}×${Math.ceil(c / 4)}`, value: a - b * Math.ceil(c / 4) };
  };
  let L = make();
  let R = make();
  let guard = 0;
  while (L.value === R.value && guard++ < 10) R = make();
  return { L, R };
}

// Quick Calc: pick the bigger side, as fast as you can.
export default function LogicGame({ seed, color, onEnd, onScore, level = 1 }) {
  const L = Math.max(1, Math.min(5, level)) - 1;
  const questions = useMemo(() => {
    const r = rng("logic-" + seed);
    return Array.from({ length: 120 }, (_, i) => makeQuestion(r, i + L * 5));
  }, [seed, L]);

  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState(null);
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

  const answer = (side) => {
    if (done.current) return;
    const q = questions[i];
    const correct = side === (q.L.value > q.R.value ? "L" : "R");
    if (correct) {
      scoreRef.current += 10 + Math.min(streak, 10) * 2;
      setStreak((s) => s + 1);
      sfx.hit(streak);
    } else {
      scoreRef.current = Math.max(0, scoreRef.current - 5);
      setStreak(0);
      sfx.miss();
    }
    setScore(scoreRef.current);
    onScore?.(scoreRef.current);
    setFlash({ side, correct, id: i });
    setI((n) => n + 1);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft") answer("L");
      if (e.key === "ArrowRight") answer("R");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const q = questions[i] || questions[0];

  return (
    <div>
      <GameHud score={score} combo={streak} remaining={DURATION - now} total={DURATION} color={color} />
      <div className="arena flex h-[58vh] max-h-[460px] min-h-[320px] flex-col items-center justify-center rounded-[26px] p-5">
        <p className="mb-6 text-sm text-white/50">Which is bigger?</p>
        <div key={i} className="rise grid w-full max-w-md grid-cols-2 gap-3">
          {["L", "R"].map((side) => {
            const showFlash = flash && flash.id === i - 1 && flash.side === side;
            return (
              <button
                key={side}
                onPointerDown={() => answer(side)}
                className="flex aspect-[4/3] items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] font-display text-3xl font-bold transition hover:border-white/25 active:scale-[0.97] sm:text-4xl"
                style={showFlash ? { borderColor: flash.correct ? color : "#ef4444" } : undefined}
              >
                {side === "L" ? q.L.text : q.R.text}
              </button>
            );
          })}
        </div>
        <p className="mt-6 hidden text-xs text-white/30 sm:block">Tip: use ← → arrow keys</p>
      </div>
    </div>
  );
}
