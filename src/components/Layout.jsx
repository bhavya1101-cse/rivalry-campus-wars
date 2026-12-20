import { NavLink, Link, useNavigate } from "react-router-dom";
import { Map, Trophy, Users, BarChart3, Swords, GraduationCap, Flame, Volume2, VolumeX, Gift, Siren, ShieldAlert, Sparkles, Crown, Radio, X, PlayCircle, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { useGame } from "../store/GameContext.jsx";
import { COLLEGES, TERRITORIES, DAILY_REWARDS, AD_REWARD } from "../data/world.js";
import { fmtTime, fmt, today } from "../lib/utils.js";
import { isMuted, setMuted, onMuteChange, sfx } from "../lib/sound.js";
import Logo from "./Logo.jsx";
import { Avatar } from "./ui.jsx";

const LINKS = [
  { to: "/", label: "War Room", icon: Map, end: true },
  { to: "/room", label: "Live Duel", icon: Swords },
  { to: "/tournaments", label: "Tournaments", icon: Trophy },
  { to: "/squad", label: "Squad", icon: Users },
  { to: "/ranks", label: "Ranks", icon: BarChart3 },
];
const DESKTOP_EXTRA = [{ to: "/learn", label: "Learn", icon: GraduationCap }];

export function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

const ISLAND_STYLE = {
  revenge: { icon: Siren, color: "#f87171" },
  cheat: { icon: ShieldAlert, color: "#f87171" },
  capture: { icon: Crown, color: "#4ade80" },
  reward: { icon: Gift, color: "#facc15" },
  success: { icon: Sparkles, color: "#67e8f9" },
  info: { icon: Radio, color: "#a5b4fc" },
};

/** iOS Dynamic Island: idle pill, persistent revenge countdown, expanding alerts. */
export function DynamicIsland() {
  const { island, world, player, online, connected } = useGame();
  const now = useNow();
  const navigate = useNavigate();
  const rv = world?.revenge && world.revenge.endsAt > now ? world.revenge : null;

  let content;
  let expanded = false;
  let onClick;
  if (island) {
    const st = ISLAND_STYLE[island.kind] || ISLAND_STYLE.info;
    expanded = true;
    content = (
      <div key={island.id} className="island-in flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full" style={{ background: `${st.color}26` }}>
          <st.icon size={16} style={{ color: st.color }} className={island.kind === "cheat" || island.kind === "revenge" ? "animate-pulse" : ""} />
        </span>
        <div className="min-w-0 text-left">
          <p className="truncate text-[13px] font-semibold leading-tight">{island.title}</p>
          {island.sub && <p className="truncate text-[11px] leading-tight text-white/55">{island.sub}</p>}
        </div>
      </div>
    );
    if (island.kind === "revenge" && rv) onClick = () => navigate(`/play/${rv.tid}?revenge=1`);
  } else if (rv) {
    const t = TERRITORIES.find((x) => x.id === rv.tid);
    content = (
      <div className="flex items-center gap-2.5">
        <Siren size={14} className="animate-pulse text-red-400" />
        <span className="hidden text-[12px] font-semibold text-red-300 sm:inline">Revenge · {t.name}</span>
        <span className="font-display text-[13px] font-bold tabular-nums text-red-300">{fmtTime(rv.endsAt - now)}</span>
      </div>
    );
    onClick = () => navigate(`/play/${rv.tid}?revenge=1`);
  } else {
    content = (
      <div className="flex items-center gap-2">
        <span className={`h-1.5 w-1.5 animate-pulse rounded-full ${connected ? "bg-emerald-400" : "bg-amber-400"}`} />
        <span className="text-[11px] font-medium text-white/60">{connected ? `${online} online` : "Connecting…"} · {player.college}</span>
      </div>
    );
  }

  return (
    <button onClick={onClick} className={`island ${expanded ? "island-expanded" : ""} ${rv && !island ? "island-alert" : ""}`} aria-live="polite">
      {content}
    </button>
  );
}

function MuteToggle() {
  const [m, setM] = useState(isMuted());
  useEffect(() => onMuteChange(setM), []);
  return (
    <button onClick={() => { setMuted(!m); if (m) sfx.tap(); }} className="press flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-white/70 hover:text-white" title={m ? "Unmute" : "Mute"}>
      {m ? <VolumeX size={16} /> : <Volume2 size={16} />}
    </button>
  );
}

function ModalShell({ children, onClose }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div className="glass-strong rise relative w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
        {onClose && (
          <button onClick={onClose} className="absolute right-4 top-4 rounded-full bg-white/10 p-1.5 text-white/60 hover:text-white"><X size={14} /></button>
        )}
        {children}
      </div>
    </div>
  );
}

function DailyGrid() {
  const { player, claimDaily } = useGame();
  const claimedToday = player.daily.last === today();
  const current = claimedToday ? (player.daily.next + 6) % 7 : player.daily.next;
  return (
    <div>
      <div className="grid grid-cols-4 gap-2">
        {DAILY_REWARDS.map((amt, i) => {
          const done = i < player.daily.next || (claimedToday && i === current);
          const isToday = i === current && !claimedToday;
          return (
            <div key={i} className={`rounded-2xl p-2.5 text-center ${i === 6 ? "col-span-2" : ""} ${isToday ? "bg-yellow-400/15 ring-1 ring-yellow-300" : done ? "bg-white/[0.04] opacity-50" : "bg-white/[0.04]"}`}>
              <p className="text-[10px] uppercase tracking-wider text-white/40">Day {i + 1}</p>
              <p className="mt-1 font-display text-sm font-bold">{done ? <Check size={14} className="mx-auto text-emerald-300" /> : fmt(amt)}</p>
            </div>
          );
        })}
      </div>
      <button onClick={claimDaily} disabled={claimedToday} className="btn-glow mt-4 w-full" style={{ "--c": "#facc15" }}>
        {claimedToday ? "Come back tomorrow" : `Claim Day ${current + 1} · ${fmt(DAILY_REWARDS[current])} PTS`}
      </button>
      <p className="mt-2 text-center text-[11px] text-white/40">Missed a day? Your ladder pauses — it never resets.</p>
    </div>
  );
}

function AdModal() {
  const { finishAd, setModal } = useGame();
  const [left, setLeft] = useState(3);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return (
    <ModalShell>
      <p className="text-[10px] uppercase tracking-[0.25em] text-white/40">Sponsored · demo ad</p>
      <div className="mt-3 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-500/40 via-fuchsia-500/30 to-amber-300/30 p-6 text-center">
        <p className="text-4xl">🍜</p>
        <p className="mt-3 font-display text-2xl font-bold">Midnight Maggi Co.</p>
        <p className="mt-1 text-sm text-white/70">Fuel for your 2 AM revenge battles.</p>
      </div>
      <button onClick={finishAd} disabled={left > 0} className="btn-glow mt-5 w-full" style={{ "--c": "#facc15" }}>
        {left > 0 ? `Reward in ${left}s` : `Claim +${AD_REWARD} PTS`}
      </button>
      <button onClick={() => setModal(null)} className="mt-2 w-full py-2 text-xs text-white/40">Skip (no reward)</button>
    </ModalShell>
  );
}

export function Modals() {
  const { modal, setModal, watchAd, player } = useGame();
  if (!modal) return null;
  if (modal.type === "ad") return <AdModal />;
  if (modal.type === "broke")
    return (
      <ModalShell onClose={() => setModal(null)}>
        <p className="text-4xl">🪙</p>
        <h2 className="mt-3 font-display text-2xl font-bold">Not enough PTS</h2>
        <p className="mt-1 text-sm text-white/60">
          This battle needs <b>{fmt(modal.need)}</b> PTS. You have <b>{fmt(player.pts)}</b>. Get back in the fight:
        </p>
        <button onClick={watchAd} className="btn-glow mt-5 w-full" style={{ "--c": "#facc15" }}>
          <PlayCircle size={17} /> Watch a 3s ad · +{AD_REWARD} PTS
        </button>
        <button onClick={() => setModal({ type: "rewards" })} className="btn-ghost mt-2 w-full"><Gift size={16} /> Daily rewards</button>
        <p className="mt-3 text-center text-[11px] text-white/40">Tip: the 1K revenge pot needs just 250 PTS.</p>
      </ModalShell>
    );
  return (
    <ModalShell onClose={() => setModal(null)}>
      <h2 className="font-display text-2xl font-bold">Daily rewards</h2>
      <p className="mb-4 mt-1 text-sm text-white/60">Log in every day. Day 7 pays big.</p>
      <DailyGrid />
      <button onClick={watchAd} className="btn-ghost mt-3 w-full"><PlayCircle size={16} /> Watch an ad · +{AD_REWARD} PTS</button>
    </ModalShell>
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
    <ModalShell>
      <p className="text-xs uppercase tracking-[0.2em] text-white/40">While you were away · {hrs}</p>
      <h2 className="mt-2 font-display text-2xl font-bold">{lost.length ? "Your campus was attacked." : "The war went on."}</h2>
      <div className="mt-4 space-y-2 text-sm">
        {lost.map((n) => <p key={n} className="text-red-300">✕ Lost {n}</p>)}
        {won.map((n) => <p key={n} className="text-emerald-300">✓ {player.college} captured {n}</p>)}
        {!lost.length && !won.length && <p className="text-white/60">Rivals gained ground. Hold your lines.</p>}
      </div>
      <button
        onClick={() => { dismissAway(); if (away.lost[0]) navigate(`/play/${away.lost[0]}?revenge=1`); }}
        className="btn-glow mt-6 w-full"
        style={{ "--c": lost.length ? "#ef4444" : COLLEGES[player.college].color }}
      >
        {lost.length ? "Start revenge" : "Back to the war"}
      </button>
      {lost.length > 0 && <button onClick={dismissAway} className="mt-2 w-full py-2 text-sm text-white/40 hover:text-white/70">Later</button>}
    </ModalShell>
  );
}

export default function Layout({ children }) {
  const { player, college, setModal } = useGame();
  const hasDaily = player.daily.last !== today();

  const link = ({ isActive }) =>
    `flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition ${isActive ? "bg-white/[0.12] text-white" : "text-white/50 hover:text-white"}`;

  return (
    <div className="relative min-h-screen pb-24 md:pb-0">
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#07080d]/55 backdrop-blur-2xl backdrop-saturate-150">
        <div className="container-x relative flex h-16 items-center justify-between gap-3">
          <Logo color="#f43f5e" />
          <div className="absolute left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2">
            <DynamicIsland />
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1 text-sm font-semibold text-orange-300 lg:flex" title="Daily streak">
              <Flame size={16} /> {player.streak}
            </span>
            <button onClick={() => setModal({ type: "rewards" })} className="press relative hidden items-center gap-1.5 rounded-full bg-yellow-400/10 px-3 py-1.5 text-sm font-bold text-yellow-300 sm:flex" title="Points & daily rewards">
              🪙 {fmt(player.pts)}
              {hasDaily && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-[#07080d]" />}
            </button>
            <MuteToggle />
            <Link to="/profile" title="Profile" className="press">
              <Avatar emoji={player.avatar} color={college.color} size={36} />
            </Link>
          </div>
        </div>
      </header>

      {/* Desktop nav */}
      <nav className="container-x mt-4 hidden justify-center md:flex">
        <div className="glass flex gap-1 p-1">
          {[...LINKS, ...DESKTOP_EXTRA].map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={link}><l.icon size={16} /> {l.label}</NavLink>
          ))}
        </div>
      </nav>

      <main className="container-x py-6">{children}</main>

      <footer className="container-x hidden border-t border-white/[0.06] py-6 text-xs text-white/30 md:block">
        RIVALRY · The Campus Wars — st. Product Hackathon 2026 (Challenge 01: st. Arena). Live Duels and Squads are real multiplayer. Rival colleges on the map, leaderboard students and ads are AI bots / demo data.
      </footer>

      {/* Mobile tab bar */}
      <nav className="fixed inset-x-3 bottom-3 z-40 md:hidden">
        <div className="glass-strong grid grid-cols-6">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}
              className={({ isActive }) => `flex flex-col items-center gap-1 py-2.5 text-[10px] ${isActive ? "text-white" : "text-white/40"}`}>
              <l.icon size={19} /> {l.label}
            </NavLink>
          ))}
          <button onClick={() => setModal({ type: "rewards" })} className="relative flex flex-col items-center gap-1 py-2.5 text-[10px] text-yellow-300">
            <Gift size={19} /> {fmt(player.pts)}
            {hasDaily && <span className="absolute right-4 top-2 h-2 w-2 rounded-full bg-red-500" />}
          </button>
        </div>
      </nav>

      <AwayModal />
      <Modals />
    </div>
  );
}
