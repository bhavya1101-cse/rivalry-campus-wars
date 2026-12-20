import { useEffect } from "react";
import { Trophy, Flame, RotateCcw, Sparkles, Crown, ShieldCheck } from "lucide-react";
import { titleName } from "./ui.jsx";
import { celebrate } from "../lib/confetti.js";
import { sfx } from "../lib/sound.js";

/** Big, emotional result screen. Losing always shows a way back. */
export default function ResultScreen({ headline, sub, won, color, score, stats = [], notes = [], children, celebrateIt }) {
  useEffect(() => {
    if (won) sfx.win();
    else sfx.lose();
    if (celebrateIt) celebrate(color);
  }, []);

  return (
    <div className="rise mx-auto max-w-md pt-4 text-center">
      <div
        className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl"
        style={{ background: won ? `${color}22` : "rgba(239,68,68,0.12)", boxShadow: `0 0 70px ${won ? color : "#ef4444"}44` }}
      >
        {won ? <Trophy size={34} style={{ color }} /> : <RotateCcw size={32} className="text-red-400" />}
      </div>
      <h1 className="mt-6 font-display text-4xl font-bold">{headline}</h1>
      {sub && <p className="mt-2 text-white/60">{sub}</p>}

      <p className="mt-6 font-display text-7xl font-bold tabular-nums" style={{ color: won ? color : "#fff" }}>{score}</p>
      <p className="text-xs uppercase tracking-[0.25em] text-white/40">points</p>

      {stats.length > 0 && (
        <div className="panel mt-6 grid grid-cols-3 divide-x divide-white/[0.06] py-4">
          {stats.map((s) => (
            <div key={s.label}>
              <p className="font-display text-xl font-bold" style={{ color: s.color }}>{s.value}</p>
              <p className="text-[11px] uppercase tracking-[0.15em] text-white/40">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {notes.length > 0 && (
        <div className="mt-4 space-y-2 text-left">
          {notes.filter(Boolean).map((n, i) => (
            <div key={i} className="flex items-start gap-2.5 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-sm">
              {n.icon === "crown" ? <Crown size={16} className="mt-0.5 shrink-0 text-yellow-300" /> :
                n.icon === "flame" ? <Flame size={16} className="mt-0.5 shrink-0 text-orange-300" /> :
                n.icon === "shield" ? <ShieldCheck size={16} className="mt-0.5 shrink-0 text-cyan-300" /> :
                <Sparkles size={16} className="mt-0.5 shrink-0" style={{ color }} />}
              <span className="text-white/80">{n.text}</span>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 space-y-2">{children}</div>
    </div>
  );
}

export function titleNotes(ids = []) {
  return ids.map((id) => ({ icon: "crown", text: `New title unlocked: ${titleName(id)}` }));
}
