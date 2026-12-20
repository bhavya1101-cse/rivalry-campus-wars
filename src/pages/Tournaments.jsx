import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Trophy, Plus, LogIn, Copy, Crown, ArrowLeft, RotateCcw, Swords } from "lucide-react";
import { useGame } from "../store/GameContext.jsx";
import { COLLEGES, COLLEGE_IDS, GAMES, BOT_NAMES, AVATARS, POTS } from "../data/world.js";
import { rng, code as makeCode, pick, copy, shareLink, fmt } from "../lib/utils.js";
import { botScore } from "../games/index.js";
import ChallengeSession from "../components/ChallengeSession.jsx";
import ResultScreen from "../components/ResultScreen.jsx";
import { Avatar, Panel } from "../components/ui.jsx";

const ROUND_NAMES = { qf: "Quarterfinal", sf: "Semifinal", f: "Final" };
const NEXT = { qf: "sf", sf: "f", f: "done" };

function buildTournament({ name, game, tcode, player, pot = 1000 }) {
  const r = rng("tour-" + tcode);
  const used = new Set();
  const bots = Array.from({ length: 7 }, () => {
    let n;
    do n = pick(BOT_NAMES, r); while (used.has(n));
    used.add(n);
    return { name: n, avatar: pick(AVATARS, r), college: pick(COLLEGE_IDS, r) };
  });
  const players = [{ name: player.tag, avatar: player.avatar, college: player.college, isYou: true }, ...bots];
  const qf = [0, 2, 4, 6].map((i) => ({ a: i, b: i + 1, sa: null, sb: null, w: null }));
  return { id: tcode + "-" + Date.now(), code: tcode, name, game, pot, players, rounds: { qf, sf: [], f: [] }, round: "qf", champion: null, out: null, createdAt: Date.now() };
}

// Resolve the current round; yourScore is used for your match (if you're still in)
function resolveRound(t, yourScore) {
  const t2 = structuredClone(t);
  const key = t2.round;
  t2.rounds[key] = t2.rounds[key].map((m, i) => {
    const sa = t2.players[m.a].isYou ? yourScore : botScore(t2.game, `${t2.code}-${key}-${i}-a`);
    let sb = t2.players[m.b].isYou ? yourScore : botScore(t2.game, `${t2.code}-${key}-${i}-b`);
    if (sa === sb) sb -= 1;
    const w = sa > sb ? m.a : m.b;
    return { ...m, sa, sb, w };
  });
  const winners = t2.rounds[key].map((m) => m.w);
  const youMatch = t2.rounds[key].find((m) => t2.players[m.a].isYou || t2.players[m.b].isYou);
  if (youMatch && !t2.players[youMatch.w].isYou) t2.out = key;

  const next = NEXT[key];
  if (next === "done") {
    t2.round = "done";
    t2.champion = t2.players[winners[0]];
  } else {
    t2.rounds[next] = [];
    for (let i = 0; i < winners.length; i += 2) t2.rounds[next].push({ a: winners[i], b: winners[i + 1], sa: null, sb: null, w: null });
    t2.round = next;
  }
  return t2;
}

// If you're knocked out, finish the bracket automatically
function autoFinish(t) {
  let x = t;
  while (x.round !== "done") x = resolveRound(x, 0);
  return x;
}

export function TournamentList() {
  const { tournaments, player, saveTournament, canStake } = useGame();
  const navigate = useNavigate();
  const [name, setName] = useState(`${player.college} Showdown`);
  const [game, setGame] = useState("reaction");
  const [pot, setPot] = useState(POTS[0]);
  const [joinCode, setJoinCode] = useState("");

  const create = (tcode = makeCode(5), g = game, n = name, p = pot) => {
    if (!canStake(p / 2)) return;
    const t = buildTournament({ name: n, game: g, tcode, player, pot: p });
    saveTournament(t, -p / 2);
    navigate(`/tournaments/${t.id}`);
  };

  const join = () => {
    const c = joinCode.trim().toUpperCase();
    if (c.length < 4) return;
    const r = rng("tour-meta-" + c);
    create(c, pick(["reaction", "memory", "logic", "chaos", "vault"], r), `Tournament ${c}`, pick(POTS, r));
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-white/40">Tournaments</p>
        <h1 className="mt-1 font-display text-3xl font-bold">8 players. 3 rounds. 1 champion.</h1>

        <div className="mt-6 space-y-3">
          {tournaments.length === 0 && (
            <div className="panel flex flex-col items-center p-10 text-center">
              <Trophy size={28} className="text-white/30" />
              <p className="mt-3 font-semibold">No tournaments yet</p>
              <p className="mt-1 text-sm text-white/50">Create one and share the code with your friends.</p>
            </div>
          )}
          {tournaments.map((t) => (
            <Link key={t.id} to={`/tournaments/${t.id}`} className="panel flex items-center justify-between gap-4 p-4 transition hover:bg-white/[0.04]">
              <div>
                <p className="font-semibold">{t.name}</p>
                <p className="text-xs text-white/40">{GAMES[t.game].name} · {fmt(t.pot || 0)} PTS pot · code {t.code}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${t.champion?.isYou ? "bg-yellow-400/15 text-yellow-300" : t.round === "done" ? "bg-white/10 text-white/50" : "bg-emerald-400/15 text-emerald-300"}`}>
                {t.champion?.isYou ? "Champion" : t.round === "done" ? "Finished" : t.out ? "Eliminated" : ROUND_NAMES[t.round]}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <aside className="space-y-5">
        <Panel title={<span className="flex items-center gap-2"><Plus size={15} /> Create tournament</span>}>
          <input value={name} onChange={(e) => setName(e.target.value)} className="field" maxLength={28} />
          <div className="mt-3 grid grid-cols-3 gap-2">
            {Object.values(GAMES).map((g) => (
              <button key={g.id} onClick={() => setGame(g.id)}
                className={`rounded-xl px-2 py-2 text-xs font-semibold transition ${game === g.id ? "bg-white text-black" : "bg-white/[0.05] text-white/60 hover:bg-white/10"}`}>
                {g.name}
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-4 gap-1.5">
            {POTS.map((p) => (
              <button key={p} onClick={() => setPot(p)} className={`press rounded-xl py-2 text-xs font-bold ${pot === p ? "bg-yellow-300 text-black" : "bg-white/[0.06] text-white/60"}`}>{p / 1000}K</button>
            ))}
          </div>
          <p className="mt-2 text-xs text-white/45">Buy-in {fmt(pot / 2)} PTS · Champion takes {fmt(pot)} · Finalist gets the buy-in back</p>
          <button onClick={() => create()} className="btn-glow mt-4 w-full" style={{ "--c": COLLEGES[player.college].color }}>Create</button>
        </Panel>

        <Panel title={<span className="flex items-center gap-2"><LogIn size={15} /> Join with code</span>}>
          <div className="flex gap-2">
            <input value={joinCode} onChange={(e) => setJoinCode(e.target.value)} placeholder="e.g. K9X2P" className="field uppercase" maxLength={6} />
            <button onClick={join} className="btn-ghost shrink-0">Join</button>
          </div>
        </Panel>
      </aside>
    </div>
  );
}

function PlayerRow({ p, score, win }) {
  return (
    <div className={`flex items-center gap-2.5 px-3 py-2 ${win === false ? "opacity-40" : ""}`}>
      <Avatar emoji={p.avatar} color={COLLEGES[p.college].color} size={26} />
      <span className={`flex-1 truncate text-sm ${p.isYou ? "font-bold" : ""}`}>{p.name}{p.isYou && " (you)"}</span>
      <span className="font-display text-sm tabular-nums text-white/60">{score ?? "–"}</span>
    </div>
  );
}

export function TournamentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tournaments, saveTournament, finishChallenge, player, notify, canStake } = useGame();
  const [playing, setPlaying] = useState(false);
  const t = tournaments.find((x) => x.id === id);
  if (!t) return <p className="text-white/60">Tournament not found. <Link to="/tournaments" className="underline">Back</Link></p>;
  const color = COLLEGES[player.college].color;

  const myMatchIdx = t.round !== "done" && !t.out
    ? t.rounds[t.round].findIndex((m) => t.players[m.a].isYou || t.players[m.b].isYou)
    : -1;
  const myMatch = myMatchIdx >= 0 ? t.rounds[t.round][myMatchIdx] : null;
  const opp = myMatch ? t.players[t.players[myMatch.a].isYou ? myMatch.b : myMatch.a] : null;
  const oppSide = myMatch && t.players[myMatch.a].isYou ? "b" : "a";
  const oppScore = myMatch ? botScore(t.game, `${t.code}-${t.round}-${myMatchIdx}-${oppSide}`) : 0;

  if (playing && myMatch)
    return (
      <ChallengeSession
        game={t.game}
        seed={`${t.code}-${t.round}`}
        color={color}
        subtitle={`${t.name} · ${ROUND_NAMES[t.round]}`}
        title={`vs ${opp.name}`}
        targetText={`${opp.name} (${opp.college}) scored ${oppScore}. Beat it to advance.`}
        rival={{ name: opp.name, color: COLLEGES[opp.college].color, score: oppScore }}
        curses
        onFinish={(score) => {
          const r = finishChallenge({ game: t.game, score, target: oppScore + 1, mode: "tournament", label: `${t.name} ${ROUND_NAMES[t.round]}` });
          let next = resolveRound(t, score);
          const lostFinal = next.out === "f";
          if (next.out) next = autoFinish(next);
          const prize = next.champion?.isYou ? t.pot || 0 : lostFinal ? (t.pot || 0) / 2 : 0;
          saveTournament(next, prize);
          return { ...r, next, prize };
        }}
        renderResult={(r) => (
          <ResultScreen
            headline={r.next.champion?.isYou ? "CHAMPION!" : r.won ? "You advance!" : `Out in the ${ROUND_NAMES[t.round].toLowerCase()}`}
            sub={r.next.champion?.isYou ? `You won the tournament and ${fmt(r.prize)} PTS. Title unlocked: Champion.` : r.prize ? `Runner-up — buy-in of ${fmt(r.prize)} PTS returned.` : r.won ? `Next: ${ROUND_NAMES[r.next.round]}` : `${oppScore - r.score + 1} points short. Start a rematch tournament and come back stronger.`}
            won={r.won}
            color={color}
            score={r.score}
            celebrateIt={r.won}
            stats={[{ label: "You", value: r.score, color }, { label: opp.name.slice(0, 10), value: oppScore, color: COLLEGES[opp.college].color }, { label: "XP", value: `+${r.xp}` }]}
            notes={[r.fuel && { icon: "flame", text: "Comeback fuel: +15 XP and +20% energy next run." }]}
          >
            <button onClick={() => setPlaying(false)} className="btn-glow w-full" style={{ "--c": color }}>View bracket</button>
          </ResultScreen>
        )}
      />
    );

  const rematch = () => {
    const p = t.pot || POTS[0];
    if (!canStake(p / 2)) return;
    const nt = buildTournament({ name: t.name, game: t.game, tcode: makeCode(5), player, pot: p });
    saveTournament(nt, -p / 2);
    navigate(`/tournaments/${nt.id}`);
  };

  return (
    <div>
      <Link to="/tournaments" className="mb-4 flex items-center gap-1.5 text-sm text-white/50 hover:text-white"><ArrowLeft size={16} /> Tournaments</Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-white/40">{GAMES[t.game].name} · {fmt(t.pot || 0)} PTS pot</p>
          <h1 className="mt-1 font-display text-3xl font-bold">{t.name}</h1>
        </div>
        <button onClick={async () => (await copy(`Join my RIVALRY tournament "${t.name}" with code ${t.code}: ${shareLink("/tournaments")}`)) && notify("Invite copied!")} className="btn-ghost">
          <Copy size={15} /> Code {t.code}
        </button>
      </div>

      {t.champion && (
        <div className="panel rise mt-5 flex items-center gap-4 p-5" style={{ borderColor: t.champion.isYou ? "#facc15" : undefined }}>
          <Crown className="text-yellow-300" />
          <p className="flex-1"><b>{t.champion.name}</b> {t.champion.isYou ? "— that's you! 🏆" : `won the tournament for ${t.champion.college}.`}</p>
          {!t.champion.isYou && <button onClick={rematch} className="btn-glow" style={{ "--c": color }}><RotateCcw size={16} /> Rematch</button>}
        </div>
      )}

      {myMatch && (
        <div className="panel rise mt-5 flex flex-wrap items-center justify-between gap-4 p-5">
          <p>Your {ROUND_NAMES[t.round].toLowerCase()}: <b>vs {opp.name}</b> <span style={{ color: COLLEGES[opp.college].color }}>({opp.college})</span></p>
          <button onClick={() => setPlaying(true)} className="btn-glow" style={{ "--c": color }}><Swords size={16} /> Play match</button>
        </div>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {["qf", "sf", "f"].map((k) => (
          <div key={k}>
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-white/40">{ROUND_NAMES[k]}</p>
            <div className="space-y-3">
              {t.rounds[k].length === 0 && <div className="panel p-4 text-sm text-white/30">Waiting…</div>}
              {t.rounds[k].map((m, i) => (
                <div key={i} className="panel divide-y divide-white/[0.05] overflow-hidden">
                  <PlayerRow p={t.players[m.a]} score={m.sa} win={m.w === null ? undefined : m.w === m.a} />
                  <PlayerRow p={t.players[m.b]} score={m.sb} win={m.w === null ? undefined : m.w === m.b} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
