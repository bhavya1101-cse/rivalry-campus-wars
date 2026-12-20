import { COLLEGES, TITLES } from "../data/world.js";

/** Waving flag in a college's colour (used for the #1 college) */
export function CollegeFlag({ id, size = 18 }) {
  const c = COLLEGES[id]?.color || "#fff";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="flag-wave inline-block shrink-0" aria-label={`${id} flag`}>
      <rect x="4" y="2" width="2" height="21" rx="1" fill="#e5e7eb" />
      <path d="M6 3c4-2 7 2 11 0 1.5-.7 3-.6 4 0v10c-1-.6-2.5-.7-4 0-4 2-7-2-11 0z" fill={c} style={{ filter: `drop-shadow(0 0 4px ${c})` }} />
    </svg>
  );
}

export function CollegeDot({ id, size = 10 }) {
  const c = COLLEGES[id];
  return <span className="inline-block shrink-0 rounded-full" style={{ width: size, height: size, background: c?.color, boxShadow: `0 0 10px ${c?.color}88` }} />;
}

export function CollegeTag({ id }) {
  const c = COLLEGES[id];
  return (
    <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: c?.color }}>
      <CollegeDot id={id} size={8} /> {c?.name}
    </span>
  );
}

export function Avatar({ emoji, color, size = 44 }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-2xl" style={{ width: size, height: size, fontSize: size * 0.5, background: `${color}1f`, boxShadow: `inset 0 0 0 1.5px ${color}66` }}>
      {emoji}
    </span>
  );
}

export function Bar({ value, max, color, h = 6 }) {
  const pct = Math.max(2, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className="w-full overflow-hidden rounded-full bg-white/10" style={{ height: h }}>
      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

export function Panel({ title, action, children, className = "" }) {
  return (
    <section className={`panel p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-sm font-semibold text-white/80">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export const titleName = (id) => TITLES.find((t) => t.id === id)?.name || id;

export function Stat({ label, value, sub }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold tabular-nums">{value}</p>
      {sub && <p className="text-xs text-white/40">{sub}</p>}
    </div>
  );
}
