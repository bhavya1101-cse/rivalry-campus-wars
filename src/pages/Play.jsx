import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams, Link } from "react-router-dom";
import { ArrowLeft, RotateCcw, Send, Map, Loader2, ShieldOff } from "lucide-react";
import { useGame } from "../store/GameContext.jsx";
import { COLLEGES, TERRITORIES, GAMES, BOT_NAMES, TUTORIALS, LEVELS, rivalScale } from "../data/world.js";
import ChallengeSession from "../components/ChallengeSession.jsx";
import ResultScreen, { titleNotes, potStat } from "../components/ResultScreen.jsx";
import { TARGETS, PLAYABLE } from "../games/index.js";
import { newSeed, fmt, copy, shareLink, whatsapp, pick, rng, fmtTime } from "../lib/utils.js";

/** Revenge needs the rival's consent before the battle starts. */
function RevengeConsent({ rival, onAccepted }) {
  const { requestRevenge } = useGame();
  const navigate = useNavigate();
  const [state, setState] = useState({ s: "asking" });
  const c = COLLEGES[rival];

  useEffect(() => {
    const t = setTimeout(() => {
      const res = requestRevenge();
      if (res.accepted) {
        setState({ s: "accepted" });
        setTimeout(onAccepted, 900);
      } else setState({ s: res.expired ? "expired" : "dodged", cooldown: res.cooldown });
    }, 1700);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/60 p-5 backdrop-blur-sm">
      <div className="glass-strong rise w-full max-w-sm p-7 text-center">
        {state.s === "asking" && (
          <>
            <Loader2 className="mx-auto animate-spin text-red-300" size={30} />
            <p className="mt-4 text-xs uppercase tracking-[0.25em] text-white/40">Revenge request sent</p>
            <h2 className="mt-2 font-display text-2xl font-bold">Waiting for <span style={{ color: c.color }}>{rival}</span>…</h2>
            <p className="mt-2 text-sm text-white/55">Revenge battles need both sides to accept.</p>
          </>
        )}
        {state.s === "accepted" && (
          <>
            <p className="text-5xl">⚔️</p>
            <h2 className="mt-3 font-display text-2xl font-bold"><span style={{ color: c.color }}>{rival}</span> accepted</h2>
            <p className="mt-2 text-sm text-white/55">Half the stake, 2× bonus. Make it count.</p>
          </>
        )}
        {(state.s === "dodged" || state.s === "expired") && (
          <>
            <ShieldOff className="mx-auto text-amber-300" size={32} />
            <p className="mt-4 inline-block rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
              {state.s === "dodged" ? "CHALLENGE DODGED" : "WINDOW CLOSED"}
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold">
              {state.s === "dodged" ? <><span style={{ color: c.color }}>{rival}</span> declined</> : "Revenge expired"}
            </h2>
            <p className="mt-2 text-sm text-white/55">
              {state.s === "dodged"
                ? `Match cancelled — no PTS lost. ${rival} is tagged as a dodger. Try again in ${fmtTime(state.cooldown || 0)}.`
                : "This revenge window has ended."}
            </p>
            <button onClick={() => navigate("/")} className="btn-ghost mt-6 w-full">Back to War Room</button>
          </>
        )}
      </div>
    </div>
  );
}

export default function Play() {
  const { tid } = useParams();
  const [qs] = useSearchParams();
  const navigate = useNavigate();
  const { world, player, finishChallenge, sentDuel, notify } = useGame();
  const t = TERRITORIES.find((x) => x.id === tid);
  const [round, setRound] = useState(0);
  const isRevenge = qs.get("revenge") === "1" && world.revenge?.tid === tid && world.revenge.endsAt > Date.now();
  const [consented, setConsented] = useState(!isRevenge);
  const maxLevel = Math.min(5, (player.levels?.[tid] || 1) + (t?.levelOffset || 0));
  const [level, setLevel] = useState(maxLevel);
  useEffect(() => setLevel(maxLevel), [maxLevel]);

  const game = useMemo(() => (t?.game === "random" ? pick(PLAYABLE) : t?.game), [tid, round]);
  const seed = useMemo(() => newSeed(), [tid, round]);

  if (!t || !game || game === "streak") return <p className="text-white/60">Territory not found. <Link to="/" className="underline">Back</Link></p>;

  const mine = COLLEGES[player.college];
  const color = isRevenge ? "#ef4444" : mine.color;
  const multiplier = (t.bonus || 1) * (isRevenge ? 2 : 1);
  const st = world.territories[tid];
  const owner = st.owner;
  const gap = Math.max(0, st.energy[owner] - st.energy[player.college]);

  // The rival champion you race against (ghost bar)
  const rivalCollege = isRevenge ? world.revenge.from : owner !== player.college
    ? owner
    : Object.entries(st.energy).filter(([c]) => c !== player.college).sort((a, b) => b[1] - a[1])[0][0];
  const target = Math.round(Math.max(TARGETS[game], (player.best[game] || 0) * 0.7) * rivalScale(level));
  const rival = { name: `${pick(BOT_NAMES, rng(seed))} · ${rivalCollege}`, color: COLLEGES[rivalCollege].color, score: target };

  const badges = [
    multiplier > 1 && `${multiplier}× energy`,
    player.comebackBoost && "+20% comeback boost",
    isRevenge && "Revenge Protocol",
  ].filter(Boolean);

  const shareDuel = async (score) => {
    const url = shareLink(`/duel?g=${game}&seed=${seed}&s=${score}&n=${encodeURIComponent(player.tag)}&c=${player.college}&a=${encodeURIComponent(player.avatar)}&p=1000`);
    const text = `⚔️ I scored ${score} in ${GAMES[game].name} on RIVALRY. ${player.college} vs you — beat me: ${url}`;
    sentDuel();
    if (navigator.share) {
      try { await navigator.share({ title: "RIVALRY duel", text, url }); return; } catch { /* fall back */ }
    }
    (await copy(text)) ? notify("Duel link copied — send it to a friend!") : window.open(whatsapp(text), "_blank");
  };

  return (
    <div>
      <button onClick={() => navigate("/")} className="mb-4 flex items-center gap-1.5 text-sm text-white/50 hover:text-white">
        <ArrowLeft size={16} /> War Room
      </button>

      {!consented && <RevengeConsent rival={world.revenge.from} onAccepted={() => setConsented(true)} />}

      {consented && (
        <ChallengeSession
          key={round}
          game={game}
          seed={seed}
          color={color}
          rival={rival}
          curses
          stakes={{ enabled: true, revenge: isRevenge }}
          subtitle={`${t.name} · ${owner === player.college ? "held by you" : `held by ${owner}`}`}
          title={isRevenge ? "Revenge Battle" : owner === player.college ? "Defend your ground" : `Attack ${owner}`}
          targetText={
            owner === player.college
              ? `Beat ${rival.name}'s ${target} to win the pot. Every point reinforces ${t.name}.`
              : `Beat ${target} to win the pot. ${fmt(gap)} energy captures ${t.name}.`
          }
          badges={badges}
          level={level}
          levelPicker={{ max: maxLevel, onPick: setLevel }}
          tutorial={{ ...TUTORIALS[tid], ...(t.game === "random" ? { steps: [`This spin: ${GAMES[game].name} — ${GAMES[game].verb}.`, ...TUTORIALS[tid].steps.slice(2)] } : {}) }}
          onFinish={(score, stake) => finishChallenge({ tid, game, score, target, multiplier, mode: isRevenge ? "revenge" : "war", label: `${t.name} · ${LEVELS[level - 1].name}`, level, ...stake })}
          renderResult={(r) => {
            const captured = r.captured;
            const headline = r.comeback ? "REVENGE COMPLETE" : captured ? "Territory captured!" : r.defended ? "Defended!" : r.won ? "Victory" : "So close.";
            const sub = r.comeback
              ? `${player.college} took back ${t.name}.`
              : captured
              ? `${t.name} now belongs to ${player.college}.`
              : r.won
              ? r.after && r.after !== player.college ? `Pot won. ${fmt(r.gap)} energy left to capture ${t.name}.` : `${player.college} holds ${t.name}.`
              : `${target - r.score} points short of ${rival.name}.`;

            const notes = [
              r.newBest && r.best > 0 && { icon: "crown", text: `New personal best! (was ${r.best})` },
              !r.newBest && r.best > 0 && r.best - r.score <= 40 && { icon: "flame", text: `Only ${r.best - r.score} points from your personal best (${r.best}).` },
              r.fuel && { icon: "flame", text: "Comeback fuel: +15 XP and +20% energy on your next run." },
              r.boosted && { icon: "spark", text: "Comeback boost applied: +20% energy." },
              r.levelUp && { icon: "crown", text: `${t.name} level unlocked: ${r.levelUp}! Harder rival, more energy.` },
              r.tierUp && { icon: "crown", text: `Rank up! You reached ${r.tierUp}.` },
              r.streakNote && { icon: "shield", text: r.streakNote },
              ...titleNotes(r.newTitles),
            ];

            return (
              <ResultScreen
                headline={headline}
                sub={sub}
                won={r.won || captured}
                color={r.comeback || r.won ? mine.color : color}
                score={r.score}
                celebrateIt={captured || r.comeback || r.newBest}
                stats={[potStat(r.pot), { label: "Energy", value: `+${fmt(r.energy)}`, color: mine.color }, { label: "XP", value: `+${r.xp}` }]}
                notes={notes}
              >
                <button onClick={() => setRound((n) => n + 1)} className="btn-glow w-full" style={{ "--c": mine.color }}>
                  <RotateCcw size={17} /> {r.won || captured ? "Play again" : "Rematch now"}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => navigate("/room")} className="btn-ghost"><Send size={16} /> Live duel a friend</button>
                  <button onClick={() => navigate("/")} className="btn-ghost"><Map size={16} /> War Room</button>
                </div>
              </ResultScreen>
            );
          }}
        />
      )}
    </div>
  );
}
