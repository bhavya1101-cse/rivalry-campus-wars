import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { TrendingUp, TrendingDown, Minus, UserPlus, Swords, Info } from "lucide-react";
import { useGame } from "../store/GameContext.jsx";
import { COLLEGES, COLLEGE_IDS, TERRITORIES, BOT_NAMES, AVATARS, BRANCHES, TITLES } from "../data/world.js";
import { Avatar, CollegeDot, CollegeFlag } from "../components/ui.jsx";
import { rng, pick, fmt, newSeed } from "../lib/utils.js";
import { PLAYABLE } from "../games/index.js";

const STUDENT_TITLES = ["Campus MVP", "Territory Defender", "Comeback King", "Loyal Warrior", "Duelist", "Conqueror"];

// Simulated students per college (deterministic so the boards stay stable)
function studentsOf(collegeId) {
  const r = rng("students-v2-" + collegeId);
  return Array.from({ length: 14 }, (_, i) => ({
    name: pick(BOT_NAMES, r) + Math.floor(r() * 90 + 10),
    avatar: pick(AVATARS, r),
    college: collegeId,
    branch: `${pick(BRANCHES, r)} • ${["1st", "2nd", "3rd", "4th"][Math.floor(r() * 4)]} Yr`,
    energy: Math.round(3200 - i * 190 - r() * 140),
    revengeWins: Math.floor(r() * 9),
    streak: Math.floor(r() * 21),
    title: i === 0 ? "Campus MVP" : pick(STUDENT_TITLES.slice(1), r),
  }));
}

function Tabs({ tab, setTab, player }) {
  const items = [["colleges", "Colleges"], ["campus", "Campus"], ["players", "All Hyderabad"]];
  return (
    <div className="glass inline-flex gap-1 p-1">
      {items.map(([k, l]) => (
        <button key={k} onClick={() => setTab(k)} className={`press rounded-full px-4 py-2 text-sm font-semibold ${tab === k ? "bg-white text-black" : "text-white/55"}`}>{l}</button>
      ))}
    </div>
  );
}

export default function Ranks() {
  const { world, player, squad, notify } = useGame();
  const navigate = useNavigate();
  const [tab, setTab] = useState("colleges");
  const [campus, setCampus] = useState(player.college);

  const myEnergy = player.history.reduce((s, h) => s + (h.energy || 0), 0);
  const me = {
    name: player.tag, avatar: player.avatar, college: player.college, branch: "You", energy: myEnergy,
    revengeWins: player.revengeWins || 0, streak: player.streak,
    title: TITLES.find((t) => t.id === player.titles[player.titles.length - 1])?.name || "Recruit", you: true,
  };

  const colleges = useMemo(() => {
    const recent = world.feed.slice(0, 20);
    return COLLEGE_IDS.map((c) => {
      const r = rng("college-meta-" + c);
      const energy = TERRITORIES.reduce((s, t) => s + world.territories[t.id].energy[c], 0);
      const squads = 12 + Math.floor(r() * 48);
      const topAvg = studentsOf(c).slice(0, 10).reduce((s, x) => s + Math.min(x.energy, 2500), 0) / 10;
      const fairness = Math.round(topAvg * 0.6 + (energy / squads) * 0.9);
      const gains = recent.filter((f) => f.kind === "capture" && f.col === c).length;
      const losses = recent.filter((f) => f.kind === "capture" && f.text.endsWith(`from ${c}`)).length;
      return {
        id: c, energy, squads, fairness, momentum: gains - losses,
        held: TERRITORIES.filter((t) => world.territories[t.id].owner === c).length,
      };
    }).sort((a, b) => b.held - a.held || b.fairness - a.fairness);
  }, [world]);

  const campusList = useMemo(() => {
    const list = studentsOf(campus);
    if (campus === player.college) list.push(me);
    return list.sort((a, b) => b.energy - a.energy);
  }, [campus, myEnergy, player.streak]);

  const allPlayers = useMemo(() => {
    const all = COLLEGE_IDS.flatMap((c) => studentsOf(c).slice(0, 4));
    return [...all, me].sort((a, b) => b.energy - a.energy).slice(0, 30);
  }, [myEnergy]);

  const invite = () => navigate("/squad"); // bots can't join; invite real friends from the Squad tab

  const duel = (p) => {
    const g = pick(PLAYABLE);
    const score = Math.round(120 + (p.energy % 140));
    navigate(`/duel?g=${g}&seed=${newSeed()}&s=${score}&n=${encodeURIComponent(p.name)}&c=${p.college}&a=${encodeURIComponent(p.avatar)}&p=1000`);
  };

  const myIdx = campusList.findIndex((p) => p.you);

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-xs uppercase tracking-[0.25em] text-white/40">Leaderboards</p>
      <h1 className="mt-1 font-display text-3xl font-bold">Who rules Hyderabad?</h1>
      <div className="mt-5"><Tabs tab={tab} setTab={setTab} player={player} /></div>

      {tab === "colleges" && (
        <div className="panel mt-5 overflow-hidden">
          <div className="hidden grid-cols-[40px_1fr_70px_100px_70px_100px_60px] gap-2 border-b border-white/[0.06] px-5 py-3 text-[11px] uppercase tracking-[0.12em] text-white/35 md:grid">
            <span>#</span><span>College</span><span>Held</span><span>Energy</span><span>Squads</span>
            <span className="flex items-center gap-1" title="Top-10 players' average with a daily energy cap, plus energy per squad — so smaller colleges can beat bigger ones">Fair score <Info size={11} /></span>
            <span>Trend</span>
          </div>
          {colleges.map((c, i) => {
            const col = COLLEGES[c.id];
            const Trend = c.momentum > 0 ? TrendingUp : c.momentum < 0 ? TrendingDown : Minus;
            return (
              <button key={c.id} onClick={() => { setCampus(c.id); setTab("campus"); }}
                className={`grid w-full grid-cols-[32px_1fr_auto] items-center gap-2 border-b border-white/[0.04] px-5 py-3.5 text-left text-sm transition hover:bg-white/[0.04] md:grid-cols-[40px_1fr_70px_100px_70px_100px_60px] ${c.id === player.college ? "bg-white/[0.05]" : ""}`}>
                <span className="font-display font-bold text-white/40">{i === 0 ? <CollegeFlag id={c.id} size={20} /> : i + 1}</span>
                <span className="flex min-w-0 items-center gap-2.5">
                  <CollegeDot id={c.id} size={9} />
                  <span className="truncate font-semibold" style={{ color: col.color }}>{col.name}</span>
                  <span className="hidden truncate text-xs text-white/35 lg:inline">{col.full}</span>
                </span>
                <span className="md:hidden text-xs text-white/50">{c.held} held · {fmt(c.fairness)}</span>
                <span className="hidden md:block">{c.held}</span>
                <span className="hidden tabular-nums text-white/70 md:block">{fmt(c.energy)}</span>
                <span className="hidden text-white/70 md:block">{c.squads}</span>
                <span className="hidden font-semibold tabular-nums md:block">{fmt(c.fairness)}</span>
                <span className={`hidden md:block ${c.momentum > 0 ? "text-emerald-300" : c.momentum < 0 ? "text-red-400" : "text-white/30"}`}><Trend size={16} /></span>
              </button>
            );
          })}
        </div>
      )}

      {tab === "campus" && (
        <div className="mt-5 space-y-4">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {COLLEGE_IDS.map((c) => (
              <button key={c} onClick={() => setCampus(c)}
                className={`press shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold ${campus === c ? "text-black" : "bg-white/[0.06] text-white/60"}`}
                style={campus === c ? { background: COLLEGES[c].color } : undefined}>
                {c}
              </button>
            ))}
          </div>

          {myIdx >= 0 && (
            <div className="glass flex items-center gap-3 px-5 py-4" style={{ boxShadow: `inset 0 0 0 1px ${COLLEGES[campus].color}55` }}>
              <Avatar emoji={player.avatar} color={COLLEGES[campus].color} size={38} />
              <p className="text-sm">
                You are <b>#{myIdx + 1}</b> in {campus}
                {myIdx > 0 && <> — <b>{fmt(campusList[myIdx - 1].energy - me.energy)}</b> energy behind #{myIdx}</>}
              </p>
            </div>
          )}

          <div className="panel divide-y divide-white/[0.05]">
            {campusList.map((p, i) => (
              <div key={p.name} className={`flex items-center gap-3 px-4 py-3 ${p.you ? "bg-white/[0.05]" : ""}`}>
                <span className="w-6 font-display text-sm font-bold text-white/35">{i + 1}</span>
                <Avatar emoji={p.avatar} color={COLLEGES[p.college].color} size={36} />
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm ${p.you ? "font-bold" : "font-medium"}`}>{p.name}{p.you && " (you)"}</p>
                  <p className="truncate text-xs text-white/40">{p.branch} · {p.title}</p>
                </div>
                <div className="hidden text-right text-xs text-white/50 sm:block">
                  <p>🔥 {p.streak} · ⚔️ {p.revengeWins}</p>
                </div>
                <span className="w-16 text-right font-display text-sm font-bold tabular-nums">{fmt(p.energy)}</span>
                {!p.you && campus === player.college ? (
                  <button onClick={() => invite(p)} title="Invite friends to your squad" className="press rounded-full bg-white/[0.07] p-2 text-white/70 hover:text-white"><UserPlus size={15} /></button>
                ) : !p.you ? (
                  <button onClick={() => duel(p)} title="Challenge" className="press rounded-full bg-white/[0.07] p-2 text-white/70 hover:text-white"><Swords size={15} /></button>
                ) : <span className="w-[31px]" />}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "players" && (
        <div className="panel mt-5 divide-y divide-white/[0.05]">
          {allPlayers.map((p, i) => (
            <div key={p.name + p.college} className={`flex items-center gap-3 px-4 py-3 ${p.you ? "bg-white/[0.05]" : ""}`}>
              <span className="w-6 font-display text-sm font-bold text-white/35">{i + 1}</span>
              <Avatar emoji={p.avatar} color={COLLEGES[p.college].color} size={36} />
              <div className="min-w-0 flex-1">
                <p className={`truncate text-sm ${p.you ? "font-bold" : "font-medium"}`}>{p.name}{p.you && " (you)"}</p>
                <p className="text-xs font-semibold" style={{ color: COLLEGES[p.college].color }}>{p.college}</p>
              </div>
              <span className="w-16 text-right font-display text-sm font-bold tabular-nums">{fmt(p.energy)}</span>
              {!p.you && p.college !== player.college ? (
                <button onClick={() => duel(p)} className="press flex items-center gap-1 rounded-full bg-white/[0.08] px-3 py-1.5 text-xs font-semibold" title="Practice duel vs this bot's score"><Swords size={13} /> Practice</button>
              ) : <span className="w-[66px]" />}
            </div>
          ))}
        </div>
      )}
      <p className="mt-4 text-xs text-white/30">Other students and college stats are AI bots for this prototype — you appear in the boards for real. Duel real friends from the Live Duel tab.</p>
    </div>
  );
}
