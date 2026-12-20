import { Link } from "react-router-dom";

export function Mark({ size = 28, color = "#f43f5e" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path d="M16 2 28 9v14l-12 7-12-7V9z" fill="none" stroke={color} strokeWidth="2.2" />
      <path d="M11 22V10h6a4 4 0 0 1 0 8h-6m6 0 4 4" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Logo({ color }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <Mark color={color} />
      <span className="hidden font-display text-lg font-bold tracking-[0.14em] sm:inline">RIVALRY</span>
    </Link>
  );
}
