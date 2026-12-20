import { useEffect, useMemo, useRef, useState } from "react";
import { rng } from "../lib/utils.js";
import { sfx } from "../lib/sound.js";
import { GameHud } from "./GameHud.jsx";

const DURATION = 18000;
const GREEN = "#4ade80";

// Reflex Rush: hit glowing green targets, avoid red bombs. Same seed => same layout for everyone.
export default function ReactionGame({ seed, onEnd, onScore, level = 1 }) {
  const L = Math.max(1, Math.min(5, level)) - 1; // 0..4
  const targets = useMemo(() => {
    const r = rng("reaction-" + seed);
    const list = [];
    let t = 350;
    let i = 0;
    while (t < DURATION - 500) {
      const progress = t / DURATION;
      const roll = r();
      list.push({
        id: i++,
        t,
        x: 9 + r() * 82,
        y: 10 + r() * 78,
        life: (1150 - progress * 450) * (1 - L * 0.09),
        size: (66 - progress * 18) * (1 - L * 0.06),
        kind: roll < 0.18 + progress * 0.1 + L * 0.04 ? "bomb" : roll > 0.93 ? "gold" : "green",
      });
      t += (520 - progress * 220 + r() * 140) * (1 - L * 0.06);
    }
    return list;
  }, [seed, L]);

  const [now, setNow] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [hit, setHit] = useState({});
  const [pops, setPops] = useState([]);
  const [shake, setShake] = useState(0);
  const start = useRef(performance.now());
  const missed = useRef(new Set());
  const done = useRef(false);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);

  const setScoreBoth = (v) => {
    scoreRef.current = Math.max(0, v);
    setScore(scoreRef.current);
    onScore?.(scoreRef.current);
  };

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

  // A missed green target breaks the combo (bombs are meant to be missed)
  useEffect(() => {
    for (const tg of targets) {
      if (tg.kind !== "bomb" && now > tg.t + tg.life && !hit[tg.id] && !missed.current.has(tg.id)) {
        missed.current.add(tg.id);
        comboRef.current = 0;
        setCombo(0);
      }
    }
  }, [now]);

  const pop = (tg, text, tone) => setPops((p) => [...p.slice(-7), { id: tg.id + "-" + Date.now(), x: tg.x, y: tg.y, text, tone }]);

  const tap = (tg, e) => {
    e.stopPropagation();
    if (hit[tg.id] || done.current) return;
    setHit((h) => ({ ...h, [tg.id]: true }));

    if (tg.kind === "bomb") {
      setScoreBoth(scoreRef.current - 40);
      comboRef.current = 0;
      setCombo(0);
      setShake((s) => s + 1);
      sfx.bomb();
      if (navigator.vibrate) navigator.vibrate(120);
      pop(tg, "−40 BOOM", "bad");
      return;
    }

    const c = comboRef.current + 1;
    comboRef.current = c;
    setCombo(c);
    const mult = c >= 10 ? 3 : c >= 5 ? 2 : 1;
    const gain = (tg.kind === "gold" ? 50 : 10) * mult;
    setScoreBoth(scoreRef.current + gain);
    sfx.hit(c);
    if (c === 5 || c === 10) {
      sfx.combo(mult);
      pop(tg, `${mult}X COMBO`, "combo");
    } else pop(tg, `+${gain}`, tg.kind === "gold" ? "gold" : "good");
  };

  const missTap = () => {
    if (comboRef.current > 0) sfx.miss();
    comboRef.current = 0;
    setCombo(0);
  };

  const live = targets.filter((tg) => now >= tg.t && now <= tg.t + tg.life && !hit[tg.id]);
  const mult = combo >= 10 ? 3 : combo >= 5 ? 2 : 1;

  return (
    <div>
      <GameHud score={score} combo={combo} comboText={mult > 1 ? `${mult}X · ${combo} combo` : null} remaining={DURATION - now} total={DURATION} color={GREEN} />
      <div
        key={shake}
        onPointerDown={missTap}
        className={`arena relative h-[56vh] max-h-[440px] min-h-[300px] w-full touch-none select-none overflow-hidden rounded-[26px] ${shake ? "shake" : ""}`}
      >
        {live.map((tg) => {
          const lifeLeft = 1 - (now - tg.t) / tg.life;
          const color = tg.kind === "bomb" ? "#ef4444" : tg.kind === "gold" ? "#facc15" : GREEN;
          return (
            <button
              key={tg.id}
              onPointerDown={(e) => tap(tg, e)}
              className={`target absolute flex items-center justify-center rounded-full ${tg.kind === "bomb" ? "bomb" : ""}`}
              style={{
                left: `${tg.x}%`,
                top: `${tg.y}%`,
                width: tg.size,
                height: tg.size,
                "--c": color,
                transform: `translate(-50%,-50%) scale(${0.65 + lifeLeft * 0.35})`,
              }}
              aria-label={tg.kind === "bomb" ? "bomb" : "target"}
            >
              {tg.kind === "bomb" ? <span className="text-xl">💣</span> : <span className="absolute inset-[32%] rounded-full bg-white/90" />}
            </button>
          );
        })}
        {pops.map((p) => (
          <span
            key={p.id}
            className={`pop pointer-events-none absolute font-display font-bold ${p.tone === "combo" ? "text-2xl text-yellow-300" : p.tone === "bad" ? "text-lg text-red-400" : p.tone === "gold" ? "text-lg text-yellow-300" : "text-base text-green-300"}`}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          >
            {p.text}
          </span>
        ))}
      </div>
    </div>
  );
}
