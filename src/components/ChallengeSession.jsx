import { useEffect, useState } from "react";
import { Play, Zap } from "lucide-react";
import { GAME_COMPONENTS } from "../games/index.js";
import { GAMES } from "../data/world.js";
import { sfx } from "../lib/sound.js";

/**
 * Intro → 3-2-1 → game → result.
 * `onFinish(score)` must return the result summary; `renderResult(summary, retry)` draws the result screen.
 */
export default function ChallengeSession({ game, seed, color, title, subtitle, targetText, badges = [], onFinish, renderResult }) {
  const [phase, setPhase] = useState("intro");
  const [count, setCount] = useState(3);
  const [summary, setSummary] = useState(null);
  const [runKey, setRunKey] = useState(0);
  const Game = GAME_COMPONENTS[game];
  const meta = GAMES[game];

  useEffect(() => {
    if (phase !== "count") return;
    if (count === 0) {
      sfx.go();
      setPhase("play");
      return;
    }
    sfx.tick();
    const t = setTimeout(() => setCount((c) => c - 1), 650);
    return () => clearTimeout(t);
  }, [phase, count]);

  const begin = () => {
    setCount(3);
    setPhase("count");
  };

  const end = (score) => {
    const s = onFinish(score);
    setSummary(s);
    setPhase("result");
  };

  const retry = () => {
    setSummary(null);
    setRunKey((k) => k + 1);
    begin();
  };

  if (phase === "intro")
    return (
      <div className="rise mx-auto max-w-md pt-6 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl" style={{ background: `${color}1a`, boxShadow: `0 0 60px ${color}33` }}>
          <Zap size={34} style={{ color }} />
        </div>
        <p className="text-xs uppercase tracking-[0.25em] text-white/40">{subtitle}</p>
        <h1 className="mt-2 font-display text-3xl font-bold">{title}</h1>
        <p className="mt-3 text-white/60">{meta.verb}{meta.seconds ? ` · ${meta.seconds}s` : ""}</p>
        {targetText && <p className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm">{targetText}</p>}
        {badges.length > 0 && (
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {badges.map((b) => (
              <span key={b} className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: `${color}1f`, color }}>
                {b}
              </span>
            ))}
          </div>
        )}
        <button onClick={begin} className="btn-glow mt-8 w-full" style={{ "--c": color }}>
          <Play size={18} fill="currentColor" /> Start
        </button>
      </div>
    );

  if (phase === "count")
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <span key={count} className="countdown font-display text-8xl font-bold" style={{ color }}>
          {count}
        </span>
      </div>
    );

  if (phase === "play")
    return (
      <div className="mx-auto max-w-2xl">
        <Game key={runKey} seed={seed} color={color} onEnd={end} />
      </div>
    );

  return renderResult(summary, retry);
}
