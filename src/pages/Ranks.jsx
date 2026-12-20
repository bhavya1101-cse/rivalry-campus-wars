import { useState } from "react";
import { useGame } from "../store/GameContext.jsx";
import { COLLEGES, COLLEGE_IDS, TERRITORIES, BOT_NAMES, AVATARS, tierFor } from "../data/world.js";
import { Avatar, Bar, Panel } from "../components/ui.jsx";
import { rng, pick, fmt } from "../lib/utils.js";

export default function Ranks() {
  const { world, player } = useGame();
  const [tab, setTab] = useState("colleges");

  const colleges = COLLEGE_IDS.map((c) => ({
    id: c,
    held: TERRITORIES.filter((t) => world.territories[t.id].owner === c).length,
    energy: TERRITORIES.reduce((s, t) => s + world.territories[t.id].energy[c], 0),
  })).sort((a, b) => b.held - a.held || b.energy - a.energy);

  // Simulated player ladder around you (demo data)
  const r = rng("ladder-v1");
  const bots = Array.from({ length: 14 }, (_, i) => ({
    name: pick(BOT_NAMES, r) + Math.floor(r() * 90 + 10),
    avatar: pick(AVATARS, r),
    college: pick(COLLEGE_IDS, r),
    xp: Math.round(3200 - i * 210 - r() * 120),
  }));
  const players = [...bots, { name: player.tag, avatar: player.avatar, college: player.college, xp: player.xp, you: true }].sort((a, b) => b.xp - a.xp);
  const myCollegePlayers = players.filter((p) => p.college === player.college);

  const list = tab === "players" ? players : myCollegePlayers;

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-xs uppercase tracking-[0.25em] text-white/40">Rankings</p>
      <h1 className="mt-1 font-display text-3xl font-bold">Who rules the campus?</h1>

      <div className="mt-6 inline-flex rounded-2xl bg-white/[0.04] p-1">
        {[["colleges", "Colleges"], ["players", "All players"], ["mine", player.college]].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === k ? "bg-white text-black" : "text-white/50"}`}>{l}</button>
        ))}
      </div>

      {tab === "colleges" ? (
        <Panel className="mt-5">
          <div className="space-y-5">
            {colleges.map((c, i) => (
              <div key={c.id} className="flex items-center gap-4">
                <span className="w-6 font-display text-lg font-bold text-white/30">{i + 1}</span>
                <div className="flex-1">
                  <div className="mb-1.5 flex justify-between">
                    <span className="font-semibold" style={{ color: COLLEGES[c.id].color }}>{COLLEGES[c.id].full}</span>
                    <span className="text-sm text-white/50">{c.held} territories</span>
                  </div>
                  <Bar value={c.energy} max={colleges.reduce((m, x) => Math.max(m, x.energy), 0)} color={COLLEGES[c.id].color} />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      ) : (
        <Panel className="mt-5">
          <ol className="divide-y divide-white/[0.05]">
            {list.map((p, i) => {
              const tier = tierFor(p.xp);
              return (
                <li key={p.name} className={`flex items-center gap-3 py-3 ${p.you ? "rounded-xl bg-white/[0.04] px-2" : ""}`}>
                  <span className="w-6 text-sm text-white/30">{i + 1}</span>
                  <Avatar emoji={p.avatar} color={COLLEGES[p.college].color} size={34} />
                  <span className={`flex-1 truncate ${p.you ? "font-bold" : ""}`}>{p.name}{p.you && " (you)"}</span>
                  <span className="text-xs font-semibold" style={{ color: tier.color }}>{tier.name}</span>
                  <span className="w-16 text-right text-sm tabular-nums text-white/50">{fmt(p.xp)} XP</span>
                </li>
              );
            })}
          </ol>
        </Panel>
      )}
      <p className="mt-4 text-xs text-white/30">Other players and college standings are simulated for this prototype.</p>
    </div>
  );
}
