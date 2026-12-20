export function GameHud({ score, combo, comboText, remaining, total, color, label }) {
  const pct = total ? Math.max(0, (remaining / total) * 100) : null;
  return (
    <div className="mb-3">
      <div className="mb-2 flex items-end justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-white/40">Score</p>
          <p className="font-display text-4xl font-bold tabular-nums leading-none">{score}</p>
        </div>
        {(comboText || combo > 1) && (
          <p key={comboText || combo} className="combo font-display text-lg font-bold" style={{ color }}>
            {comboText || `${combo}× combo`}
          </p>
        )}
        <div className="text-right">
          <p className="text-[11px] uppercase tracking-[0.2em] text-white/40">{label || "Time"}</p>
          <p className="font-display text-2xl font-bold tabular-nums leading-none">
            {total ? Math.ceil(Math.max(0, remaining) / 1000) + "s" : remaining}
          </p>
        </div>
      </div>
      {pct !== null && (
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color, transition: "width 120ms linear" }} />
        </div>
      )}
    </div>
  );
}
