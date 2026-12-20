import { COLLEGES, TERRITORIES, GAMES } from "../data/world.js";

const R = 62; // hex radius
const W = Math.sqrt(3) * R;
const hexPath = (cx, cy, r) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 30);
    return `${i ? "L" : "M"}${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join("") + "Z";

const ICON = { reaction: "⚡", memory: "🧠", logic: "🔢", random: "❓", streak: "🔥", vault: "💣", chaos: "🤡", color: "🎨", grid: "🔍" };

export default function WarMap({ territories, me, revengeTid, selected, onSelect, levels = {}, topCollege }) {
  const pos = (t) => ({ cx: 80 + t.x * (W + 8), cy: 80 + t.y * (R * 1.5 + 6) });
  return (
    <svg viewBox="-4 2 572 352" className="w-full select-none" role="img" aria-label="Campus war map">
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="rgba(255,255,255,0.035)" />
        </pattern>
      </defs>
      <rect x="-4" y="2" width="572" height="352" fill="url(#grid)" />

      {TERRITORIES.map((t) => {
        const st = territories[t.id];
        const owner = COLLEGES[st.owner];
        const { cx, cy } = pos(t);
        const sorted = Object.entries(st.energy).sort((a, b) => b[1] - a[1]);
        const contested = sorted[1][1] > sorted[0][1] * 0.9;
        const isRevenge = revengeTid === t.id;
        const isSel = selected === t.id;
        const mine = st.owner === me;
        return (
          <g key={t.id} className="hex cursor-pointer" onClick={() => onSelect(t.id)} style={{ "--c": owner.color }}>
            {(isRevenge || contested) && (
              <path d={hexPath(cx, cy, R + 4)} fill="none" stroke={isRevenge ? "#ef4444" : owner.color} strokeWidth="2" className="hex-pulse" />
            )}
            <path
              d={hexPath(cx, cy, R - 2)}
              fill={owner.color}
              fillOpacity={isSel ? 0.32 : mine ? 0.22 : 0.12}
              stroke={owner.color}
              strokeOpacity={isSel ? 1 : 0.55}
              strokeWidth={isSel ? 3 : 1.5}
              filter={isSel ? "url(#glow)" : undefined}
            />
            <text x={cx} y={cy - 14} textAnchor="middle" fontSize="20">{ICON[t.game]}</text>
            {st.owner === topCollege && (
              <g transform={`translate(${cx + 26},${cy - 44})`}>
                <g className="flag-wave">
                  <rect x="0" y="0" width="2" height="22" rx="1" fill="#e5e7eb" />
                  <path d="M2 1c4-2 7 2 11 0v10c-4 2-7-2-11 0z" fill={owner.color} />
                </g>
              </g>
            )}
            <text x={cx} y={cy + 10} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#fff">{t.name}</text>
            <text x={cx} y={cy + 26} textAnchor="middle" fontSize="10" fontWeight="700" fill={owner.color} letterSpacing="1">{owner.name}</text>
            {t.game !== "streak" && <text x={cx} y={cy + 42} textAnchor="middle" fontSize="9" fill="#fcd34d">{"★".repeat(Math.min(5, (levels[t.id] || 1) + (t.levelOffset || 0)))}</text>}
            {isRevenge && <text x={cx} y={cy - 36} textAnchor="middle" fontSize="9" fontWeight="700" fill="#f87171" letterSpacing="1.5">LOST</text>}
            {!isRevenge && contested && <text x={cx} y={cy - 36} textAnchor="middle" fontSize="9" fontWeight="700" fill="#fbbf24" letterSpacing="1.5">CONTESTED</text>}
          </g>
        );
      })}
    </svg>
  );
}

export const gameLabel = (t) => (t.game === "random" ? "Random game" : t.game === "streak" ? "Daily check-in" : GAMES[t.game].name);
