import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Copy, Share2, Siren, LogOut, Crown, Wifi, WifiOff } from "lucide-react";
import { useGame } from "../store/GameContext.jsx";
import { COLLEGES, TERRITORIES } from "../data/world.js";
import { Avatar, Bar, Panel } from "../components/ui.jsx";
import { copy, whatsapp, fmt } from "../lib/utils.js";
import { playerId } from "../lib/socket.js";

export default function Squad() {
  const { squad, player, world, createSquad, joinSquad, leaveSquad, rallySquad, notify, connected } = useGame();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [busy, setBusy] = useState(false);
  const myId = playerId();

  const status = (
    <p className={`mt-3 flex items-center gap-2 text-xs ${connected ? "text-emerald-300" : "text-amber-300"}`}>
      {connected ? <Wifi size={14} /> : <WifiOff size={14} />} {connected ? "Live — squads sync across phones" : "Connecting to live server… (first connect can take ~30s)"}
    </p>
  );

  if (!squad)
    return (
      <div className="mx-auto max-w-lg">
        <p className="text-xs uppercase tracking-[0.25em] text-white/40">Squad</p>
        <h1 className="mt-1 font-display text-3xl font-bold">Build your army</h1>
        <p className="mt-2 text-white/60">Create a squad, share the link, and your friends appear here for real. Every battle you play adds energy to your squad.</p>
        {status}
        <Panel className="mt-6" title="Create a squad">
          <div className="flex gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Squad name" maxLength={20} className="field" />
            <button disabled={name.trim().length < 3 || busy || !connected} onClick={async () => { setBusy(true); await createSquad(name.trim()); setBusy(false); }} className="btn-glow shrink-0">
              {busy ? "…" : "Create"}
            </button>
          </div>
        </Panel>
        <Panel className="mt-4" title="Got an invite code?">
          <div className="flex gap-2">
            <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder="e.g. 7QK2M" maxLength={5} className="field uppercase" />
            <button disabled={joinCode.length < 5 || busy || !connected} onClick={async () => { setBusy(true); await joinSquad(joinCode); setBusy(false); }} className="btn-ghost shrink-0">Join</button>
          </div>
        </Panel>
      </div>
    );

  const members = squad.members || [];
  const total = members.reduce((s, m) => s + (m.energy || 0), 0);
  const inviteUrl = `${location.origin}/?squad=${squad.code}`;
  const rv = world.revenge && world.revenge.endsAt > Date.now() ? world.revenge : null;
  const top = members[0]?.energy || 1;

  const invite = async (text) => {
    if (navigator.share) {
      try { await navigator.share({ title: "Join my RIVALRY squad", text, url: inviteUrl }); return; } catch { /* fall back */ }
    }
    (await copy(`${text}`)) ? notify("Invite copied — paste it to your friends") : window.open(whatsapp(text), "_blank");
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-white/40">Squad · {squad.college}</p>
            <h1 className="mt-1 font-display text-3xl font-bold">{squad.name}</h1>
            {status}
          </div>
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">Squad energy</p>
            <p className="font-display text-3xl font-bold text-rose-300">{fmt(total)}</p>
          </div>
        </div>

        {rv && (
          <div className="glass rise flex flex-wrap items-center justify-between gap-3 p-5" style={{ boxShadow: "inset 0 0 0 1px rgba(244,63,94,0.5)" }}>
            <p className="flex items-center gap-2 text-sm"><Siren size={16} className="text-rose-400" /> {TERRITORIES.find((t) => t.id === rv.tid).name} was taken by {rv.from}.</p>
            <div className="flex gap-2">
              <button onClick={() => { rallySquad(`${rv.from} took ${TERRITORIES.find((t) => t.id === rv.tid).name}. Strike back now!`); notify("Rally sent to your squad"); }} className="btn-ghost"><Siren size={15} /> Rally squad</button>
              <button onClick={() => navigate(`/play/${rv.tid}?revenge=1`)} className="btn-glow">Strike back</button>
            </div>
          </div>
        )}

        <Panel title={<span className="flex items-center gap-2"><Users size={15} /> Members · {members.length}/5</span>}>
          <div className="space-y-4">
            {members.map((m, i) => (
              <div key={m.id} className="flex items-center gap-3">
                <span className="w-4 text-xs text-white/30">{i + 1}</span>
                <div className="relative">
                  <Avatar emoji={m.avatar} color={COLLEGES[m.college]?.color || "#fff"} size={40} />
                  <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-[#12060b] ${m.online ? "bg-emerald-400" : "bg-white/25"}`} />
                </div>
                <div className="flex-1">
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className={m.id === myId ? "font-bold" : ""}>
                      {m.tag}{m.id === myId && " (you)"}
                      {m.leader && <Crown size={12} className="ml-1.5 inline text-yellow-300" />}
                      {i === 0 && m.energy > 0 && <span className="ml-2 text-xs text-yellow-300">MVP</span>}
                    </span>
                    <span className="tabular-nums text-white/50">{fmt(m.energy)}</span>
                  </div>
                  <Bar value={m.energy} max={top} color="#f43f5e" h={4} />
                </div>
              </div>
            ))}
          </div>
          {members.length < 5 && (
            <button onClick={() => invite(`Join my squad "${squad.name}" on RIVALRY (code ${squad.code}): ${inviteUrl}`)} className="btn-glow mt-5 w-full">
              <Share2 size={16} /> Invite friends
            </button>
          )}
        </Panel>
      </div>

      <aside className="space-y-5">
        <Panel title="Invite code">
          <button onClick={async () => (await copy(squad.code)) && notify("Code copied")} className="flex w-full items-center justify-between rounded-2xl bg-white/[0.05] px-4 py-3 font-display text-2xl font-bold tracking-[0.3em]">
            {squad.code} <Copy size={16} className="text-white/40" />
          </button>
          <p className="mt-3 text-xs text-white/45">Friends open the link (or enter this code on the Squad tab) after creating their player.</p>
        </Panel>
        <Panel title="How squads work">
          <ul className="space-y-2 text-sm text-white/60">
            <li>• Up to 5 real players</li>
            <li>• Every battle you finish adds its energy here</li>
            <li>• Green dot = online right now</li>
            <li>• "Rally" pings every member's phone during a revenge</li>
          </ul>
          <button onClick={leaveSquad} className="mt-4 flex items-center gap-1.5 text-xs text-white/35 hover:text-white/70"><LogOut size={13} /> Leave squad</button>
        </Panel>
      </aside>
    </div>
  );
}
