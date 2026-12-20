import { NavLink, Link, useNavigate } from "react-router-dom";
import { Map, Trophy, Users, BarChart3, Flame, Coins, Siren, X, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useGame } from "../store/GameContext.jsx";
import { COLLEGES, TERRITORIES } from "../data/world.js";
import { fmtTime } from "../lib/utils.js";
import Logo from "./Logo.jsx";
import { Avatar } from "./ui.jsx";

const LINKS = [
  { to: "/", label: "War Room", icon: Map, end: true },
  { to: "/tournaments", label: "Tournaments", icon: Trophy },
  { to: "/squad", label: "Squad", icon: Users },
  { to: "/ranks", label: "Ranks", icon: BarChart3 },
];

function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

export function RevengeBanner() {
  const { world, player } = useGame();
  const now = useNow();
  const navigate = useNavigate();
  const rv = world?.revenge;
  if (!rv || rv.endsAt < now) return null;
  const t = TERRITORIES.find((x) => x.id === rv.tid);
  const enemy = COLLEGES[rv.from];
  return (
    <div className="revenge-bar sticky top-16 z-30 border-b border-red-500/30">
      <div className="container-x flex flex-wrap items-center justify-between gap-3 py-2.5">
        <p className="flex items-center gap-2 text-sm">
          <Siren size={16} className="animate-pulse text-red-400" />
          <span className="font-semibold tracking-wide text-red-300">REVENGE PROTOCOL</span>
          <span className="text-white/70">
            <span style={{ color: enemy.color }}>{enemy.name}</span> took {t.name}. 2× energy for {player.college}.
          </span>
        </p>
        <div className="flex items-center gap-3">
          <span className="font-display text-lg font-bold tabular-nums text-red-300">{fmtTime(rv.endsAt - now)}</span>
          <button onClick={() => navigate(`/play/${rv.tid}?revenge=1`)} className="rounded-xl bg-red-500 px-4 py-1.5 text-sm font-semibold text-white hover:bg-red-400">
            Strike back
          </button>
        </div>
      </div>
    </div>
  );
}

export function AwayModal() {
  const { away, dismissAway, player } = useGame();
  const navigate = useNavigate();
  if (!away) return null;
  const lost = away.lost.map((id) => TERRITORIES.find((t) => t.id === id)?.name);
  const won = away.won.map((id) => TERRITORIES.find((t) => t.id === id)?.name);
  const hrs = away.minutes >= 60 ? `${Math.floor(away.minutes / 60)}h ${away.minutes % 60}m` : `${away.minutes}m`;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-5 backdrop-blur-sm">
      <div className="panel rise w-full max-w-sm p-6">
        <p className="text-xs uppercase tracking-[0.2em] text-white/40">While you were away · {hrs}</p>
        <h2 className="mt-2 font-display text-2xl font-bold">{lost.length ? "Your campus was attacked." : "The war went on."}</h2>
        <div className="mt-5 space-y-2 text-sm">
          {lost.map((n) => <p key={n} className="text-red-300">✕ Lost {n}</p>)}
          {won.map((n) => <p key={n} className="text-emerald-300">✓ {player.college} captured {n}</p>)}
          {!lost.length && !won.length && <p className="text-white/60">Rivals gained ground. Hold your lines.</p>}
        </div>
        <button
          onClick={() => {
            dismissAway();
            if (away.lost[0]) navigate(`/play/${away.lost[0]}?revenge=1`);
          }}
          className="btn-glow mt-6 w-full"
          style={{ "--c": lost.length ? "#ef4444" : COLLEGES[player.college].color }}
        >
          {lost.length ? "Start revenge" : "Back to the war"}
        </button>
        {lost.length > 0 && (
          <button onClick={dismissAway} className="mt-2 w-full py-2 text-sm text-white/40 hover:text-white/70">Later</button>
        )}
      </div>
    </div>
  );
}

export function Toast() {
  const { toast } = useGame();
  if (!toast) return null;
  return (
    <div key={toast.id} className="rise fixed bottom-24 left-1/2 z-50 -translate-x-1/2 md:bottom-8">
      <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#161a23] px-4 py-3 text-sm shadow-2xl">
        <CheckCircle2 size={16} className="text-emerald-400" /> {toast.msg}
      </div>
    </div>
  );
}

export default function Layout({ children }) {
  const { player, college } = useGame();

  const link = ({ isActive }) =>
    `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${isActive ? "bg-white/10 text-white" : "text-white/50 hover:text-white"}`;

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <header className="sticky top-0 z-40 h-16 border-b border-white/[0.06] bg-[#0b0d12]/85 backdrop-blur-xl">
        <div className="container-x flex h-full items-center justify-between gap-4">
          <Logo color={college?.color} />
          <nav className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={link}>
                <l.icon size={16} /> {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-sm font-semibold text-orange-300" title="Daily streak">
              <Flame size={16} /> {player.streak}
            </span>
            <span className="hidden items-center gap-1 text-sm font-semibold text-yellow-300 sm:flex" title="Coins">
              <Coins size={16} /> {player.coins}
            </span>
            <Link to="/profile" title="Profile">
              <Avatar emoji={player.avatar} color={college.color} size={36} />
            </Link>
          </div>
        </div>
      </header>

      <RevengeBanner />
      <main className="container-x py-6 md:py-8">{children}</main>

      <footer className="container-x hidden border-t border-white/[0.06] py-6 text-xs text-white/30 md:block">
        RIVALRY · The Campus Wars — built for st. Product Hackathon 2026 (Challenge 01: st. Arena). College standings are simulated demo data.
      </footer>

      {/* Mobile tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.06] bg-[#0b0d12]/95 backdrop-blur-xl md:hidden">
        <div className="grid grid-cols-4">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}
              className={({ isActive }) => `flex flex-col items-center gap-1 py-3 text-[11px] ${isActive ? "text-white" : "text-white/40"}`}>
              <l.icon size={20} /> {l.label}
            </NavLink>
          ))}
        </div>
      </nav>

      <AwayModal />
      <Toast />
    </div>
  );
}
