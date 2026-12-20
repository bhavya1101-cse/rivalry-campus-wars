import { useState } from "react";
import { Lock, Crown, Volume2, VolumeX, Siren, RotateCcw, ShieldCheck, ShieldAlert, Wallet, Gift } from "lucide-react";
import { useGame } from "../store/GameContext.jsx";
import { TITLES, TIERS, GAMES, tierFor, levelFor } from "../data/world.js";
import { Avatar, Bar, Panel, Stat } from "../components/ui.jsx";
import { isMuted, setMuted } from "../lib/sound.js";
import { timeAgo } from "../lib/utils.js";

export default function Profile() {
  const { player, college, triggerAttack, reset, notify, flagCheat, drainPoints, setModal } = useGame();
  const [muted, setM] = useState(isMuted());
  const [confirmReset, setConfirmReset] = useState(false);

  const tier = tierFor(player.xp);
  const nextTier = TIERS.find((t) => t.min > player.xp);
  const level = levelFor(player.xp);
  const winRate = player.played ? Math.round((player.wins / player.played) * 100) : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <div className="panel flex flex-wrap items-center gap-5 p-6">
          <Avatar emoji={player.avatar} color={college.color} size={80} />
          <div className="flex-1">
            <h1 className="font-display text-3xl font-bold">{player.tag}</h1>
            <p className="text-sm" style={{ color: college.color }}>{college.full}</p>
            <p className="mt-1 text-sm" style={{ color: tier.color }}>{tier.name} · Level {level}</p>
          </div>
          <div className="w-full sm:w-56">
            <div className="mb-1.5 flex justify-between text-xs text-white/50">
              <span>{player.xp} XP</span>
              <span>{nextTier ? `${nextTier.min - player.xp} to ${nextTier.name}` : "Max tier"}</span>
            </div>
            <Bar value={player.xp - tier.min} max={(nextTier?.min || player.xp + 1) - tier.min} color={tier.color} />
          </div>
        </div>

        <div className="panel grid grid-cols-2 gap-5 p-6 sm:grid-cols-4">
          <Stat label="Played" value={player.played} />
          <Stat label="Win rate" value={`${winRate}%`} />
          <Stat label="Streak" value={`${player.streak}🔥`} sub={`${player.shields} shields`} />
          <Stat label="Points" value={player.pts.toLocaleString("en-IN")} sub="PTS" />
        </div>

        <Panel title={<span className="flex items-center gap-2"><Crown size={15} /> Titles · {player.titles.length}/{TITLES.length}</span>}>
          <div className="grid gap-3 sm:grid-cols-2">
            {TITLES.map((t) => {
              const got = player.titles.includes(t.id);
              return (
                <div key={t.id} className={`flex items-center gap-3 rounded-2xl border border-white/[0.06] p-3 ${got ? "" : "opacity-45"}`}>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: got ? `${college.color}22` : "rgba(255,255,255,0.05)" }}>
                    {got ? <Crown size={17} style={{ color: college.color }} /> : <Lock size={15} className="text-white/40" />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-white/40">{got ? "Unlocked" : t.hint}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>

      <aside className="space-y-5">
        <Panel title={<span className="flex items-center gap-2"><ShieldCheck size={15} className="text-emerald-300" /> FairPlay Sentinel</span>}>
          <div className="flex items-end justify-between">
            <p className="font-display text-4xl font-bold" style={{ color: player.fairplay.score >= 90 ? "#4ade80" : player.fairplay.score >= 70 ? "#facc15" : "#f87171" }}>
              {player.fairplay.score}<span className="text-lg text-white/35">/100</span>
            </p>
            <p className="text-xs text-white/40">Trust score</p>
          </div>
          <p className="mt-2 text-xs text-white/45">Watches for tab switching and auto-clicker speed during live matches. Flags void the match and forfeit the stake.</p>
          {player.fairplay.flags.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {player.fairplay.flags.slice(0, 4).map((f, i) => (
                <li key={i} className="flex gap-2 text-xs text-red-300"><ShieldAlert size={13} className="mt-0.5 shrink-0" /> <span className="flex-1">{f.reason}</span> <span className="text-white/30">{timeAgo(f.t)}</span></li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title={<span className="flex items-center gap-2"><Wallet size={15} className="text-yellow-300" /> Points</span>}>
          <p className="font-display text-3xl font-bold text-yellow-300">{player.pts.toLocaleString("en-IN")} <span className="text-base text-white/40">PTS</span></p>
          <button onClick={() => setModal({ type: "rewards" })} className="btn-ghost mt-3 w-full"><Gift size={15} /> Daily rewards & ads</button>
        </Panel>

        <Panel title="Personal bests">
          <div className="space-y-3">
            {Object.values(GAMES).map((g) => (
              <div key={g.id} className="flex justify-between text-sm">
                <span className="text-white/60">{g.name}</span>
                <span className="font-display font-bold">{player.best[g.id] || "–"}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Match history">
          {player.history.length === 0 ? (
            <p className="text-sm text-white/40">No matches yet — pick a territory and fight.</p>
          ) : (
            <ul className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {player.history.map((h, i) => (
                <li key={i} className="flex items-center gap-3 text-sm">
                  <span className={`h-2 w-2 rounded-full ${h.won ? "bg-emerald-400" : "bg-red-400"}`} />
                  <span className="flex-1 truncate text-white/70">{h.label}</span>
                  <span className="font-display font-bold tabular-nums">{h.score}</span>
                  <span className="w-8 text-right text-xs text-white/30">{timeAgo(h.t)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Settings">
          <button onClick={() => { setMuted(!muted); setM(!muted); }} className="flex w-full items-center justify-between py-1 text-sm">
            <span>Sound effects</span>
            {muted ? <VolumeX size={17} className="text-white/40" /> : <Volume2 size={17} />}
          </button>
          <div className="mt-4 border-t border-white/[0.06] pt-4">
            <p className="mb-2 text-xs uppercase tracking-[0.18em] text-white/30">Demo controls</p>
            <div className="space-y-2">
              <button onClick={triggerAttack} className="btn-ghost w-full text-sm"><Siren size={15} /> Simulate a rival attack</button>
              <button onClick={() => flagCheat("Demo: auto-clicker pattern detected")} className="btn-ghost w-full text-sm"><ShieldAlert size={15} /> Simulate cheat alert</button>
              <button onClick={drainPoints} className="btn-ghost w-full text-sm"><Wallet size={15} /> Drain to 0 PTS</button>
            </div>
            {confirmReset ? (
              <button onClick={reset} className="mt-2 w-full rounded-xl bg-red-500/90 py-2 text-sm font-semibold">Tap again to erase progress</button>
            ) : (
              <button onClick={() => setConfirmReset(true)} className="mt-2 flex w-full items-center justify-center gap-1.5 py-2 text-xs text-white/30 hover:text-white/60">
                <RotateCcw size={13} /> Reset progress
              </button>
            )}
          </div>
        </Panel>
      </aside>
    </div>
  );
}
