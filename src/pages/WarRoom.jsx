import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Swords, Flame, Shield, Gift, Radio, Target } from "lucide-react";
import { useGame } from "../store/GameContext.jsx";
import { COLLEGES, COLLEGE_IDS, TERRITORIES, levelFor, tierFor, LEVELS, TUTORIALS } from "../data/world.js";
import { TodaysRun } from "./Daily.jsx";
import { GraduationCap } from "lucide-react";
import WarMap, { gameLabel } from "../components/WarMap.jsx";
import { Bar, CollegeDot, Panel, CollegeFlag } from "../components/ui.jsx";
import { fmt, timeAgo, today } from "../lib/utils.js";

function TerritoryCard({ tid }) {
  const { world, player, checkIn } = useGame();
  const navigate = useNavigate();
  const t = TERRITORIES.find((x) => x.id === tid);
  const st = world.territories[tid];
  const sorted = Object.entries(st.energy).sort((a, b) => b[1] - a[1]);
  const max = sorted[0][1];
  const mine = st.owner === player.college;
  const myEnergy = st.energy[player.college];
  const gap = max - myEnergy;
  const isRevenge = world.revenge?.tid === tid && world.revenge.endsAt > Date.now();
  const dodgers = Object.entries(world.dodged || {}).filter(([, until]) => until > Date.now()).map(([c]) => c);
  const checkedIn = player.lastCheckIn === today();

  const cta = t.game === "streak"
    ? checkedIn ? "Checked in today ✓" : "Check in (+streak)"
    : isRevenge ? "Strike back · 2× energy" : mine ? (sorted[1][1] > max * 0.9 ? "Defend" : "Reinforce") : "Attack";

  const go = () => {
    if (t.game === "streak") return !checkedIn && checkIn();
    navigate(`/play/${tid}${isRevenge ? "?revenge=1" : ""}`);
  };

  return (
    <div className="rise" key={tid}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">{gameLabel(t)}{t.bonus ? " · 2× energy" : ""}</p>
          {t.game !== "streak" && (() => {
            const lv = Math.min(5, (player.levels?.[tid] || 1) + (t.levelOffset || 0));
            return <p className="mt-1 text-xs font-semibold" style={{ color: LEVELS[lv - 1].color }}>{"★".repeat(lv)}<span className="text-white/20">{"★".repeat(5 - lv)}</span> · {LEVELS[lv - 1].name}</p>;
          })()}
          <h3 className="mt-1 font-display text-2xl font-bold">{t.name}</h3>
          <p className="text-sm text-white/50">{t.tagline}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ background: `${COLLEGES[st.owner].color}22`, color: COLLEGES[st.owner].color }}>
            {COLLEGES[st.owner].name}
          </span>
          {dodgers.includes(st.owner) && <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">CHALLENGE DODGED</span>}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {sorted.slice(0, 4).map(([c, e]) => (
          <div key={c}>
            <div className="mb-1 flex justify-between text-xs">
              <span className="flex items-center gap-2 font-semibold"><CollegeDot id={c} size={7} /> {c}{c === player.college && <span className="text-white/40">(you)</span>}</span>
              <span className="tabular-nums text-white/50">{fmt(e)}</span>
            </div>
            <Bar value={e} max={max} color={COLLEGES[c].color} />
          </div>
        ))}
      </div>

      {!mine && t.game !== "streak" && <p className="mt-4 text-sm text-white/60">{fmt(gap)} energy to capture it.</p>}

      {!(player.tutorials || []).includes(tid) && (
        <Link to={tid === "streak" ? "/learn" : `/practice/${tid}`} className="mt-4 block text-center text-xs text-rose-300 underline">
          New here? Learn {TUTORIALS[tid].title.split(" · ")[0]} first (no stakes)
        </Link>
      )}
      <button onClick={go} disabled={t.game === "streak" && checkedIn}
        className="btn-glow mt-5 w-full" style={{ "--c": isRevenge ? "#ef4444" : COLLEGES[player.college].color }}>
        {t.game === "streak" ? <Flame size={17} /> : <Swords size={17} />} {cta}
      </button>
    </div>
  );
}

export default function WarRoom() {
  const { world, player, missions, claimMission, college } = useGame();
  const [selected, setSelected] = useState(world.revenge?.tid || TERRITORIES.find((t) => world.territories[t.id].owner !== player.college)?.id || "speed");

  const standings = COLLEGE_IDS.map((c) => ({
    id: c,
    held: TERRITORIES.filter((t) => world.territories[t.id].owner === c).length,
    energy: TERRITORIES.reduce((s, t) => s + world.territories[t.id].energy[c], 0),
  })).sort((a, b) => b.held - a.held || b.energy - a.energy);
  const myRank = standings.findIndex((s) => s.id === player.college) + 1;
  const tier = tierFor(player.xp);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        {/* Header strip */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-white/40">War Room</p>
            <h1 className="mt-1 font-display text-3xl font-bold">
              <span style={{ color: college.color }}>{college.name}</span> is #{myRank} <span className="text-base font-medium text-white/40">of 12</span>
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-white/60">
              <CollegeFlag id={standings[0].id} size={18} /> <span style={{ color: COLLEGES[standings[0].id].color }} className="font-semibold">{standings[0].id}</span> rules the campus right now
            </p>
          </div>
          <div className="flex gap-5 text-right">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">Level</p>
              <p className="font-display text-xl font-bold">{levelFor(player.xp)}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">Tier</p>
              <p className="font-display text-xl font-bold" style={{ color: tier.color }}>{tier.name}</p>
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="panel overflow-hidden p-3 md:p-5">
          <WarMap territories={world.territories} me={player.college} revengeTid={world.revenge?.endsAt > Date.now() ? world.revenge.tid : null} selected={selected} onSelect={setSelected} levels={player.levels || {}} topCollege={standings[0].id} />
        </div>

        {/* Standings: top 4 + you */}
        <div className="grid grid-cols-5 gap-2">
          {[...standings.filter((s) => s.id !== player.college).slice(0, 4), standings.find((s) => s.id === player.college)].sort((a, b) => standings.indexOf(a) - standings.indexOf(b)).map((s) => {
            const i = standings.indexOf(s);
            return (
              <Link to="/ranks" key={s.id} className={`panel p-3 text-center ${s.id === player.college ? "ring-1" : ""}`} style={{ "--tw-ring-color": COLLEGES[s.id].color }}>
                <p className="flex items-center justify-center gap-1 text-[10px] text-white/40">{i === 0 && <CollegeFlag id={s.id} size={14} />}#{i + 1}</p>
                <p className="font-display text-sm font-bold" style={{ color: COLLEGES[s.id].color }}>{s.id}</p>
                <p className="mt-1 text-xs text-white/60">{s.held} held</p>
              </Link>
            );
          })}
        </div>
      </div>

      <aside className="space-y-5">
        <Panel><TerritoryCard tid={selected} /></Panel>

        <TodaysRun />

        <Link to="/learn" className="glass flex items-center justify-between px-5 py-4">
          <span className="flex items-center gap-2.5 text-sm font-semibold"><GraduationCap size={17} className="text-rose-300" /> How to play · tutorials</span>
          <span className="text-xs text-white/50">{(player.tutorials || []).length}/10 done</span>
        </Link>

        <Panel title={<span className="flex items-center gap-2"><Target size={15} /> Daily missions</span>} action={<span className="text-xs text-white/40">resets daily</span>}>
          <div className="space-y-4">
            {missions?.items.map((m) => {
              const done = m.progress >= m.goal;
              return (
                <div key={m.id}>
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                    <span className={m.claimed ? "text-white/30 line-through" : ""}>{m.label}</span>
                    {done && !m.claimed ? (
                      <button onClick={() => claimMission(m.id)} className="flex items-center gap-1 rounded-lg bg-yellow-400 px-2.5 py-1 text-xs font-bold text-black">
                        <Gift size={12} /> Claim
                      </button>
                    ) : (
                      <span className="text-xs tabular-nums text-white/40">{m.claimed ? "✓" : `${fmt(m.progress)}/${fmt(m.goal)} · ${m.pts} PTS`}</span>
                    )}
                  </div>
                  <Bar value={m.progress} max={m.goal} color={m.claimed ? "#ffffff33" : college.color} h={4} />
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel title={<span className="flex items-center gap-2"><Flame size={15} className="text-orange-300" /> Streak</span>}>
          <div className="flex items-center justify-between">
            <p className="font-display text-3xl font-bold">{player.streak} <span className="text-base font-normal text-white/40">days</span></p>
            <p className="flex items-center gap-1.5 text-sm text-white/60"><Shield size={15} className="text-cyan-300" /> {player.shields} shield{player.shields === 1 ? "" : "s"}</p>
          </div>
          <p className="mt-2 text-xs text-white/40">Every 3-day streak earns a shield that protects your streak if you miss a day.</p>
        </Panel>

        <Panel title={<span className="flex items-center gap-2"><Radio size={15} className="text-red-400" /> War feed</span>} action={<span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] text-white/45">rivals are AI bots</span>}>
          <ul className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
            {world.feed.slice(0, 14).map((f, i) => (
              <li key={f.t + "-" + i} className="flex gap-2.5 text-sm">
                <span className="mt-1.5"><CollegeDot id={f.col} size={7} /></span>
                <span className={`flex-1 ${f.kind === "capture" ? "text-white" : "text-white/55"}`}>{f.text}</span>
                <span className="text-xs text-white/30">{timeAgo(f.t)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </aside>
    </div>
  );
}
