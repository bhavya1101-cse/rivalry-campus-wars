import { useEffect, useMemo, useRef, useState } from "react";
import { rng } from "../lib/utils.js";
import { sfx } from "../lib/sound.js";
import { GameHud } from "./GameHud.jsx";

const DURATION = 30000;

// Reflex Rush: tap targets before they vanish. Same seed => same targets for everyone.
export default function ReactionGame({ seed, color, onEnd }) {
  const targets = useMemo(() => {
    const r = rng("reaction-" + seed);
    const list = [];
    let t = 400;
    let i = 0;
    while (t < DURATION - 600) {
      const progress = t / DURATION;
      list.push({
        id: i++,
        t,
        x: 8 + r() * 84,
        y: 10 + r() * 78,
        life: 1300 - progress * 550,
        size: 64 - progress * 22,
        gold: r() < 0.08,
      });
      t += 720 - progress * 360 + r() * 160;
    }
    return list;
  }, [seed]);

  const [now, setNow] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [hit, setHit] = useState({});
  const [pops, setPops] = useState([]);
  const start = useRef(performance.now());
  const missed = useRef(new Set());
  const done = useRef(false);
  const scoreRef = useRef(0);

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

  // targets that expired without a tap break the combo
  useEffect(() => {
    for (const tg of targets) {
      if (now > tg.t + tg.life && !hit[tg.id] && !missed.current.has(tg.id)) {
        missed.current.add(tg.id);
        setCombo(0);
      }
    }
  }, [now]);

  const tap = (tg, e) => {
    e.stopPropagation();
    if (hit[tg.id]) return;
    const gain = (tg.gold ? 30 : 10) + Math.min(combo, 10) * 2;
    scoreRef.current += gain;
    setScore(scoreRef.current);
    setCombo((c) => c + 1);
    setHit((h) => ({ ...h, [tg.id]: true }));
    setPops((p) => [...p.slice(-6), { id: tg.id, x: tg.x, y: tg.y, gain }]);
    sfx.hit(combo);
  };

  const missTap = () => {
    if (combo > 0) sfx.miss();
    setCombo(0);
  };

  const live = targets.filter((tg) => now >= tg.t && now <= tg.t + tg.life && !hit[tg.id]);

  return (
    <div>
      <GameHud score={score} combo={combo} remaining={DURATION - now} total={DURATION} color={color} />
      <div onPointerDown={missTap} className="arena relative h-[58vh] max-h-[460px] min-h-[320px] w-full touch-none select-none overflow-hidden rounded-3xl">
        {live.map((tg) => {
          const lifeLeft = 1 - (now - tg.t) / tg.life;
          return (
            <button
              key={tg.id}
              onPointerDown={(e) => tap(tg, e)}
              className="target absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                left: `${tg.x}%`,
                top: `${tg.y}%`,
                width: tg.size,
                height: tg.size,
                "--c": tg.gold ? "#facc15" : color,
                transform: `translate(-50%,-50%) scale(${0.6 + lifeLeft * 0.4})`,
              }}
              aria-label="target"
            >
              <span className="absolute inset-[30%] rounded-full bg-white/90" />
            </button>
          );
        })}
        {pops.map((p) => (
          <span key={p.id} className="pop pointer-events-none absolute text-sm font-bold" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
            +{p.gain}
          </span>
        ))}
      </div>
    </div>
  );
}
