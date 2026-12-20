import { useEffect, useMemo, useRef, useState } from "react";
import { rng } from "../lib/utils.js";
import { sfx } from "../lib/sound.js";
import { GameHud } from "./GameHud.jsx";

// Pattern Lock: watch the sequence, repeat it. It grows every round.
export default function MemoryGame({ seed, color, onEnd, onScore, level = 1 }) {
  const L = Math.max(1, Math.min(5, level)) - 1;
  const sequence = useMemo(() => {
    const r = rng("memory-" + seed);
    return Array.from({ length: 40 }, () => Math.floor(r() * 9));
  }, [seed]);

  const [round, setRound] = useState(L >= 2 ? 2 : 1);
  const [phase, setPhase] = useState("show"); // show | input | fail
  const [lit, setLit] = useState(null);
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState(null);
  const scoreRef = useRef(0);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Play the sequence for this round
  useEffect(() => {
    if (phase !== "show") return;
    const speed = Math.max(200, 560 - round * 25 - L * 45);
    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
    later(() => {
      sequence.slice(0, round).forEach((cell, i) => {
        later(() => {
          setLit(cell);
          sfx.flash(cell);
        }, i * speed);
        later(() => setLit(null), i * speed + speed * 0.65);
      });
      later(() => {
        setPhase("input");
        setStep(0);
      }, round * speed + 100);
    }, 650);
  }, [phase, round]);

  const press = (cell) => {
    if (phase !== "input") return;
    setLit(cell);
    setTimeout(() => setLit((l) => (l === cell ? null : l)), 180);

    if (cell !== sequence[step]) {
      setWrong(cell);
      setPhase("fail");
      sfx.miss();
      setTimeout(() => onEnd(scoreRef.current), 900);
      return;
    }
    sfx.flash(cell);
    scoreRef.current += 5;
    if (step + 1 === round) {
      scoreRef.current += round * 10;
      setScore(scoreRef.current);
      onScore?.(scoreRef.current);
      setPhase("show");
      setRound((r) => r + 1);
    } else {
      setScore(scoreRef.current);
      onScore?.(scoreRef.current);
      setStep(step + 1);
    }
  };

  return (
    <div>
      <GameHud score={score} remaining={`Round ${round}`} label="Level" color={color} />
      <div className="arena flex h-[58vh] max-h-[460px] min-h-[320px] flex-col items-center justify-center rounded-[26px] p-5">
        <p className="mb-5 h-5 text-sm text-white/50">
          {phase === "show" ? "Watch…" : phase === "input" ? `Your turn · ${step}/${round}` : "Pattern broken"}
        </p>
        <div className="grid w-full max-w-[300px] grid-cols-3 gap-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <button
              key={i}
              onPointerDown={() => press(i)}
              className="aspect-square rounded-2xl border transition-all duration-150"
              style={{
                borderColor: lit === i ? color : "rgba(255,255,255,0.08)",
                background: wrong === i ? "#ef4444" : lit === i ? color : "rgba(255,255,255,0.04)",
                boxShadow: lit === i ? `0 0 32px ${color}` : "none",
                transform: lit === i ? "scale(0.96)" : "scale(1)",
                cursor: phase === "input" ? "pointer" : "default",
              }}
              aria-label={`tile ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
