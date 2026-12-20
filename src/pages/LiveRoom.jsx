import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Copy, Share2, Swords, Loader2, LogOut, RotateCcw, Wifi, WifiOff, Check } from "lucide-react";
import { useGame } from "../store/GameContext.jsx";
import { COLLEGES, GAMES, POTS, potMath } from "../data/world.js";
import { GAME_COMPONENTS } from "../games/index.js";
import { socket, ask, playerId } from "../lib/socket.js";
import { copy, fmt, whatsapp } from "../lib/utils.js";
import { sfx } from "../lib/sound.js";
import { Avatar } from "../components/ui.jsx";
import ResultScreen, { potStat } from "../components/ResultScreen.jsx";

function PlayerCard({ p, me, ready, empty, color }) {
  if (empty)
    return (
      <div className="glass flex flex-1 flex-col items-center gap-3 p-5 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-[22px] border border-dashed border-white/20">
          <Loader2 className="animate-spin text-white/40" size={22} />
        </div>
        <p className="text-sm text-white/50">Waiting for your friend…</p>
      </div>
    );
  const c = COLLEGES[p.college] || COLLEGES.BVRIT;
  return (
    <div className="glass flex flex-1 flex-col items-center gap-2 p-5 text-center" style={ready ? { boxShadow: `inset 0 0 0 1.5px ${color}` } : undefined}>
      <Avatar emoji={p.avatar} color={c.color} size={64} />
      <p className="mt-1 font-semibold">{p.tag}{me && " (you)"}</p>
      <p className="text-xs font-semibold" style={{ color: c.color }}>{p.college}</p>
      <span className={`mt-1 rounded-full px-3 py-1 text-xs font-bold ${ready ? "bg-emerald-400/15 text-emerald-300" : "bg-white/[0.06] text-white/45"}`}>
        {ready ? "READY" : "Not ready"}
      </span>
    </div>
  );
}

export default function LiveRoom() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { player, me, canStake, finishChallenge, flagCheat, connected, notify } = useGame();
  const [room, setRoom] = useState(null);
  const [error, setError] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [oppLive, setOppLive] = useState(0);
  const [myLive, setMyLive] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [summary, setSummary] = useState(null);
  const settledFor = useRef(null);
  const lastSent = useRef(0);
  const taps = useRef([]);
  const myId = playerId();
  const brand = "#e11d48";

  // Join + subscribe
  useEffect(() => {
    if (!code) return;
    let alive = true;
    const join = async () => {
      const res = await ask("room:join", { code, player: me() });
      if (!alive) return;
      if (!res?.ok) setError(res?.error || "Couldn't join the room");
    };
    const onState = (r) => r.code === code && setRoom(r);
    const onLive = ({ id, score }) => id !== myId && setOppLive(score);
    socket.on("room:state", onState);
    socket.on("room:live", onLive);
    socket.on("connect", join);
    if (socket.connected) join();
    return () => {
      alive = false;
      socket.off("room:state", onState);
      socket.off("room:live", onLive);
      socket.off("connect", join);
    };
  }, [code]);

  useEffect(() => () => code && socket.emit("room:leave"), [code]);

  // Clock for countdown
  useEffect(() => {
    if (room?.state !== "playing") return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [room?.state]);

  // Reset live scores when a new match starts
  useEffect(() => {
    if (room?.state === "playing") {
      setOppLive(0);
      setMyLive(0);
      setSummary(null);
    }
  }, [room?.seed]);

  // FairPlay during live match
  useEffect(() => {
    if (room?.state !== "playing") return;
    const trip = (reason) => {
      socket.emit("room:finish", { score: 0, flagged: true });
      flagCheat(reason, potMath(room.pot).stake);
    };
    const onVis = () => document.hidden && Date.now() > room.startAt && trip("Tab switch detected during a live duel");
    const onTap = () => {
      const t = performance.now();
      taps.current = [...taps.current.filter((x) => t - x < 140), t];
      if (taps.current.length >= 5) trip("Inhuman tap speed in a live duel");
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pointerdown", onTap, true);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointerdown", onTap, true);
    };
  }, [room?.state, room?.seed]);

  // Settle PTS once per finished match
  useEffect(() => {
    if (room?.state !== "done" || !room.result || settledFor.current === room.seed) return;
    settledFor.current = room.seed;
    const mine = room.result.scores[myId] ?? 0;
    const won = room.result.winner === myId;
    const opp = room.players.find((p) => p.id !== myId);
    const r = finishChallenge({ game: room.game, score: mine, target: won ? mine : mine + 1, mode: "duel", label: `Live duel vs ${opp?.tag || "rival"}`, pot: room.pot });
    setSummary({ ...r, won, opp, oppScore: opp ? room.result.scores[opp.id] ?? 0 : 0, forfeit: room.result.forfeit });
  }, [room?.state, room?.result]);

  const create = async () => {
    setBusy(true);
    setError("");
    const res = await ask("room:create", { player: me() });
    setBusy(false);
    if (res?.ok) navigate(`/room/${res.code}`);
    else setError(res?.error || "Couldn't create a room");
  };

  // ---------- No code: create or join ----------
  if (!code)
    return (
      <div className="mx-auto max-w-md pt-2">
        <p className="text-xs uppercase tracking-[0.25em] text-white/40">Live duel</p>
        <h1 className="mt-1 font-display text-3xl font-bold">Play a friend, live.</h1>
        <p className="mt-2 text-white/60">Create a room, send the link, and you'll both see each other here. Same round, same moment, real scores.</p>
        <p className={`mt-4 flex items-center gap-2 text-xs ${connected ? "text-emerald-300" : "text-amber-300"}`}>
          {connected ? <Wifi size={14} /> : <WifiOff size={14} />} {connected ? "Connected to live server" : "Connecting to live server… (first connect can take ~30s)"}
        </p>
        <button onClick={create} disabled={busy || !connected} className="btn-glow mt-6 w-full">
          <Swords size={18} /> {busy ? "Creating…" : "Create live room"}
        </button>
        <div className="glass mt-4 p-4">
          <p className="mb-2 text-sm font-semibold">Have a room code?</p>
          <div className="flex gap-2">
            <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder="e.g. K9X2P" maxLength={5} className="field uppercase" />
            <button disabled={joinCode.length < 5} onClick={() => navigate(`/room/${joinCode}`)} className="btn-ghost shrink-0">Join</button>
          </div>
        </div>
        {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
      </div>
    );

  if (error)
    return (
      <div className="mx-auto max-w-md pt-6 text-center">
        <p className="font-display text-2xl font-bold">Couldn't join</p>
        <p className="mt-2 text-white/60">{error}</p>
        <button onClick={() => navigate("/room")} className="btn-glow mt-6 w-full">Back</button>
      </div>
    );

  if (!room)
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center gap-3 text-white/60">
        <Loader2 className="animate-spin" />
        <p className="text-sm">{connected ? "Joining room…" : "Waking up the live server…"}</p>
      </div>
    );

  const meP = room.players.find((p) => p.id === myId);
  const opp = room.players.find((p) => p.id !== myId);
  const isHost = room.host === myId;
  const link = `${location.origin}/room/${room.code}`;
  const math = potMath(room.pot);

  // ---------- Playing ----------
  if (room.state === "playing") {
    const Game = GAME_COMPONENTS[room.game];
    const left = room.startAt - now;
    if (left > 0)
      return (
        <div className="flex h-[60vh] flex-col items-center justify-center">
          <p className="text-sm text-white/50">{meP?.tag} vs {opp?.tag} · {GAMES[room.game].name}</p>
          <span key={Math.ceil(left / 1000)} className="countdown mt-4 font-display text-8xl font-bold text-rose-400">{Math.ceil(left / 1000)}</span>
        </div>
      );
    const myDone = meP?.final !== null && meP?.final !== undefined;
    if (myDone)
      return (
        <div className="flex h-[50vh] flex-col items-center justify-center gap-3 text-center">
          <Loader2 className="animate-spin text-rose-300" />
          <p className="font-display text-2xl font-bold">You scored {meP.final}</p>
          <p className="text-white/55">Waiting for {opp?.tag} to finish… (they're at {oppLive})</p>
        </div>
      );
    const scale = Math.max(myLive, oppLive, 50) * 1.1;
    return (
      <div className="mx-auto max-w-2xl">
        <div className="glass mb-3 space-y-2 px-4 py-3">
          {[{ n: "You", v: myLive, c: brand }, { n: opp?.tag || "Rival", v: oppLive, c: COLLEGES[opp?.college]?.color || "#fff" }].map((b) => (
            <div key={b.n} className="flex items-center gap-3 text-xs">
              <span className="w-20 truncate font-semibold">{b.n}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full transition-all duration-200" style={{ width: `${(b.v / scale) * 100}%`, background: b.c }} />
              </div>
              <span className="w-10 text-right font-display font-bold tabular-nums">{b.v}</span>
            </div>
          ))}
          <p className="text-center text-[10px] uppercase tracking-[0.2em] text-emerald-300/80">● live</p>
        </div>
        <Game
          key={room.seed}
          seed={room.seed}
          color={brand}
          onScore={(s) => {
            setMyLive(s);
            const t = Date.now();
            if (t - lastSent.current > 250) {
              lastSent.current = t;
              socket.emit("room:score", { score: s });
            }
          }}
          onEnd={(s) => {
            setMyLive(s);
            socket.emit("room:score", { score: s });
            socket.emit("room:finish", { score: s });
          }}
        />
      </div>
    );
  }

  // ---------- Result ----------
  if (room.state === "done" && summary)
    return (
      <ResultScreen
        headline={summary.won ? "You won the duel!" : "Duel lost"}
        sub={summary.forfeit ? (summary.won ? `${summary.opp?.tag || "Your rival"} left or was flagged — you win by forfeit.` : "Match forfeited.") : summary.oppScore === summary.score ? `Tie on points — ${summary.won ? "you" : summary.opp?.tag} finished first.` : summary.won ? `${summary.opp?.tag} wants a rematch, surely.` : `${summary.oppScore - summary.score} points behind ${summary.opp?.tag}.`}
        won={summary.won}
        color={brand}
        score={summary.score}
        celebrateIt={summary.won}
        stats={[potStat(summary.pot), { label: "You", value: summary.score }, { label: (summary.opp?.tag || "Rival").slice(0, 10), value: summary.oppScore }]}
      >
        <button onClick={() => socket.emit("room:rematch")} disabled={!opp} className="btn-glow w-full"><RotateCcw size={17} /> {opp ? "Rematch" : "Friend left"}</button>
        <button onClick={() => navigate("/room")} className="btn-ghost w-full"><LogOut size={16} /> Leave room</button>
      </ResultScreen>
    );

  // ---------- Lobby ----------
  const iAmReady = !!meP?.ready;
  const toggleReady = () => {
    if (!iAmReady && !canStake(math.stake)) return;
    sfx.tap();
    socket.emit("room:ready", { ready: !iAmReady });
  };
  const share = async () => {
    const text = `⚔️ Duel me live on RIVALRY — room ${room.code}: ${link}`;
    if (navigator.share) {
      try { await navigator.share({ title: "RIVALRY live duel", text, url: link }); return; } catch { /* fall back */ }
    }
    (await copy(link)) ? notify("Room link copied") : window.open(whatsapp(text), "_blank");
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-white/40">Live duel room</p>
          <h1 className="mt-1 font-display text-4xl font-bold tracking-[0.15em]">{room.code}</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={async () => (await copy(link)) && notify("Room link copied")} className="btn-ghost"><Copy size={15} /> Copy</button>
          <button onClick={share} className="btn-ghost"><Share2 size={15} /> Invite</button>
        </div>
      </div>

      <div className="mt-6 flex items-stretch gap-3">
        <PlayerCard p={meP || { tag: player.tag, avatar: player.avatar, college: player.college }} me ready={iAmReady} color={brand} />
        <div className="flex items-center font-display text-xl font-bold text-white/30">VS</div>
        {opp ? <PlayerCard p={opp} ready={opp.ready} color={brand} /> : <PlayerCard empty />}
      </div>

      <div className="glass mt-4 space-y-4 p-5">
        <div>
          <p className="mb-2 text-sm font-semibold">Game {!isHost && <span className="font-normal text-white/40">· host picks</span>}</p>
          <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
            {Object.values(GAMES).map((g) => (
              <button key={g.id} disabled={!isHost} onClick={() => socket.emit("room:config", { game: g.id, pot: room.pot })}
                className={`press rounded-xl px-2 py-2 text-xs font-semibold ${room.game === g.id ? "bg-white text-black" : "bg-white/[0.06] text-white/60"} disabled:opacity-100`}>
                {g.name}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold">Match pot</p>
          <div className="grid grid-cols-4 gap-1.5">
            {POTS.map((p) => (
              <button key={p} disabled={!isHost} onClick={() => socket.emit("room:config", { game: room.game, pot: p })}
                className={`press rounded-xl py-2 text-sm font-bold ${room.pot === p ? "bg-yellow-300 text-black" : "bg-white/[0.06] text-white/60"} disabled:opacity-100`}>
                {p / 1000}K
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-white/50">Each of you stakes {fmt(math.stake)} PTS · winner takes {fmt(math.payout)}</p>
        </div>
      </div>

      <button onClick={toggleReady} disabled={!opp} className="btn-glow mt-5 w-full">
        {iAmReady ? <><Check size={18} /> Ready — waiting for {opp?.tag}</> : opp ? "I'm ready" : "Invite a friend to start"}
      </button>
      <p className="mt-3 text-center text-xs text-white/40">The match starts automatically when both players are ready.</p>
    </div>
  );
}
