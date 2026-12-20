import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Copy, Share2, Siren, LogOut } from "lucide-react";
import { useGame } from "../store/GameContext.jsx";
import { COLLEGES, TERRITORIES, BOT_NAMES } from "../data/world.js";
import { Avatar, Bar, Panel } from "../components/ui.jsx";
import { copy, shareLink, whatsapp, fmt, rng, pick } from "../lib/utils.js";

export default function Squad() {
  const { squad, player, world, createSquad, joinSquad, leaveSquad, notify } = useGame();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const color = COLLEGES[player.college].color;

  const myEnergy = player.history.reduce((s, h) => s + (h.energy || 0), 0);

  if (!squad)
    return (
      <div className="mx-auto max-w-lg">
        <p className="text-xs uppercase tracking-[0.25em] text-white/40">Squad</p>
        <h1 className="mt-1 font-display text-3xl font-bold">Build your army</h1>
        <p className="mt-2 text-white/60">Squads of 3–5 friends fight together, rally during Revenge Protocols and climb the squad rankings.</p>
        <Panel className="mt-6" title="Create a squad">
          <div className="flex gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Squad name" maxLength={20} className="field" />
            <button disabled={name.trim().length < 3} onClick={() => createSquad(name.trim())} className="btn-glow shrink-0" style={{ "--c": color }}>Create</button>
          </div>
        </Panel>
        <Panel className="mt-4" title="Have an invite code?">
          <div className="flex gap-2">
            <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder="e.g. 7QK2M" maxLength={6} className="field uppercase" />
            <button disabled={joinCode.length < 4} onClick={() => joinSquad(joinCode)} className="btn-ghost shrink-0">Join</button>
          </div>
        </Panel>
      </div>
    );

  const members = [{ name: `${player.tag} (you)`, avatar: player.avatar, energy: myEnergy, you: true }, ...squad.members].sort((a, b) => b.energy - a.energy);
  const total = members.reduce((s, m) => s + m.energy, 0);
  const inviteUrl = shareLink(`/?squad=${squad.code}&sn=${encodeURIComponent(squad.name)}&n=${encodeURIComponent(player.tag)}`);

  // Simulated rival squads around your squad's score
  const r = rng("squads-" + squad.code);
  const rivals = Array.from({ length: 5 }, (_, i) => ({ name: `${pick(BOT_NAMES, r)} Squad`, energy: Math.round(total * (0.5 + r() * 1.1)) + i * 37 }));
  const board = [...rivals, { name: squad.name, energy: total, you: true }].sort((a, b) => b.energy - a.energy);

  const rv = world.revenge && world.revenge.endsAt > Date.now() ? world.revenge : null;

  const invite = async (text) => {
    if (navigator.share) {
      try { await navigator.share({ title: "Join my RIVALRY squad", text, url: inviteUrl }); return; } catch { /* fall back */ }
    }
    (await copy(text)) ? notify("Invite copied!") : window.open(whatsapp(text), "_blank");
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-white/40">Squad · {player.college}</p>
            <h1 className="mt-1 font-display text-3xl font-bold">{squad.name}</h1>
          </div>
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">Squad energy</p>
            <p className="font-display text-2xl font-bold" style={{ color }}>{fmt(total)}</p>
          </div>
        </div>

        {rv && (
          <div className="panel rise flex flex-wrap items-center justify-between gap-3 border-red-500/40 p-5">
            <p className="flex items-center gap-2 text-sm"><Siren size={16} className="text-red-400" /> {TERRITORIES.find((t) => t.id === rv.tid).name} was taken by {rv.from}. Rally your squad!</p>
            <div className="flex gap-2">
              <button onClick={() => invite(`🚨 REVENGE PROTOCOL: ${rv.from} took our territory. Join ${squad.name} and strike back: ${inviteUrl}`)} className="btn-ghost"><Share2 size={15} /> Rally</button>
              <button onClick={() => navigate(`/play/${rv.tid}?revenge=1`)} className="rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white">Strike back</button>
            </div>
          </div>
        )}

        <Panel title={<span className="flex items-center gap-2"><Users size={15} /> Members · {members.length}/5</span>}>
          <div className="space-y-4">
            {members.map((m, i) => (
              <div key={m.name} className="flex items-center gap-3">
                <span className="w-4 text-xs text-white/30">{i + 1}</span>
                <Avatar emoji={m.avatar} color={color} size={36} />
                <div className="flex-1">
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className={m.you ? "font-bold" : ""}>{m.name}{i === 0 && <span className="ml-2 text-xs text-yellow-300">MVP</span>}</span>
                    <span className="tabular-nums text-white/50">{fmt(m.energy)}</span>
                  </div>
                  <Bar value={m.energy} max={members[0].energy || 1} color={color} h={4} />
                </div>
              </div>
            ))}
          </div>
          {members.length < 5 && (
            <button onClick={() => invite(`Join my squad "${squad.name}" on RIVALRY and fight for ${player.college}: ${inviteUrl}`)} className="btn-glow mt-5 w-full" style={{ "--c": color }}>
              <Share2 size={16} /> Invite friends
            </button>
          )}
        </Panel>
      </div>

      <aside className="space-y-5">
        <Panel title="Squad rankings">
          <ol className="space-y-3">
            {board.map((s, i) => (
              <li key={s.name + i} className={`flex items-center gap-3 text-sm ${s.you ? "font-bold" : "text-white/70"}`}>
                <span className="w-5 text-white/30">#{i + 1}</span>
                <span className="flex-1 truncate" style={s.you ? { color } : undefined}>{s.name}</span>
                <span className="tabular-nums text-white/50">{fmt(s.energy)}</span>
              </li>
            ))}
          </ol>
        </Panel>
        <Panel title="Invite code">
          <button onClick={async () => (await copy(squad.code)) && notify("Code copied")} className="flex w-full items-center justify-between rounded-xl bg-white/[0.04] px-4 py-3 font-display text-xl font-bold tracking-[0.3em]">
            {squad.code} <Copy size={16} className="text-white/40" />
          </button>
          <button onClick={leaveSquad} className="mt-4 flex items-center gap-1.5 text-xs text-white/30 hover:text-white/60"><LogOut size={13} /> Leave squad</button>
        </Panel>
      </aside>
    </div>
  );
}
