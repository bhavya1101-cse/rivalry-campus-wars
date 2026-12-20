import { useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams, Link } from "react-router-dom";
import { ArrowLeft, RotateCcw, Send, Map } from "lucide-react";
import { useGame } from "../store/GameContext.jsx";
import { COLLEGES, TERRITORIES, GAMES } from "../data/world.js";
import ChallengeSession from "../components/ChallengeSession.jsx";
import ResultScreen, { titleNotes } from "../components/ResultScreen.jsx";
import { TARGETS } from "../games/index.js";
import { newSeed, fmt, copy, shareLink, whatsapp, pick } from "../lib/utils.js";

export default function Play() {
  const { tid } = useParams();
  const [qs] = useSearchParams();
  const navigate = useNavigate();
  const { world, player, finishChallenge, sentDuel, notify } = useGame();
  const t = TERRITORIES.find((x) => x.id === tid);
  const [round, setRound] = useState(0);

  const isRevenge = qs.get("revenge") === "1" && world.revenge?.tid === tid && world.revenge.endsAt > Date.now();
  const game = useMemo(() => (t?.game === "random" ? pick(["reaction", "memory", "logic"]) : t?.game), [tid, round]);
  const seed = useMemo(() => newSeed(), [tid, round]);

  if (!t || !game || game === "streak") return <p className="text-white/60">Territory not found. <Link to="/" className="underline">Back</Link></p>;

  const color = isRevenge ? "#ef4444" : COLLEGES[player.college].color;
  const multiplier = (t.bonus || 1) * (isRevenge ? 2 : 1);
  const target = Math.max(TARGETS[game], Math.round((player.best[game] || 0) * 0.85));
  const st = world.territories[tid];
  const owner = st.owner;
  const gap = Math.max(0, st.energy[owner] - st.energy[player.college]);

  const badges = [
    multiplier > 1 && `${multiplier}× energy`,
    player.comebackBoost && "+20% comeback boost",
    isRevenge && "Revenge Protocol",
  ].filter(Boolean);

  const shareDuel = async (score) => {
    const url = shareLink(`/duel?g=${game}&seed=${seed}&s=${score}&n=${encodeURIComponent(player.tag)}&c=${player.college}&a=${encodeURIComponent(player.avatar)}`);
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

      <ChallengeSession
        key={round}
        game={game}
        seed={seed}
        color={color}
        subtitle={`${t.name} · ${owner === player.college ? "held by you" : `held by ${owner}`}`}
        title={isRevenge ? "Strike back" : owner === player.college ? "Defend your ground" : `Attack ${owner}`}
        targetText={
          owner === player.college
            ? `Reinforce ${t.name} so ${COLLEGES[player.college].name} keeps it. Beat ${target} for a win.`
            : `${fmt(gap)} energy needed to capture. Every point = ${multiplier} energy. Beat ${target} for a win.`
        }
        badges={badges}
        onFinish={(score) => finishChallenge({ tid, game, score, target, multiplier, mode: isRevenge ? "revenge" : "war", label: t.name })}
        renderResult={(r) => {
          const captured = r.captured;
          const headline = r.comeback ? "REVENGE COMPLETE" : captured ? "Territory captured!" : r.defended ? "Defended!" : r.won ? "Victory" : "So close.";
          const sub = r.comeback
            ? `${player.college} took back ${t.name}. +150 coins, +150 XP.`
            : captured
            ? `${t.name} now belongs to ${player.college}.`
            : r.after && r.after !== player.college
            ? `${fmt(r.gap)} energy left to capture ${t.name}. Your squad can finish it.`
            : r.won
            ? `${player.college} holds ${t.name}.`
            : `${target - r.score} points short of a win.`;

          const notes = [
            r.newBest && r.best > 0 && { icon: "crown", text: `New personal best! (was ${r.best})` },
            !r.newBest && r.best > 0 && r.best - r.score <= 40 && { icon: "flame", text: `Only ${r.best - r.score} points from your personal best (${r.best}).` },
            r.fuel && { icon: "flame", text: "Comeback fuel: +15 XP and +20% energy on your next run." },
            r.boosted && { icon: "spark", text: "Comeback boost applied: +20% energy." },
            r.tierUp && { icon: "crown", text: `Rank up! You reached ${r.tierUp}.` },
            r.streakNote && { icon: "shield", text: r.streakNote },
            ...titleNotes(r.newTitles),
          ];

          return (
            <ResultScreen
              headline={headline}
              sub={sub}
              won={r.won || captured}
              color={color === "#ef4444" && (r.comeback || r.won) ? COLLEGES[player.college].color : color}
              score={r.score}
              celebrateIt={captured || r.comeback || r.newBest}
              stats={[
                { label: "Energy", value: `+${fmt(r.energy)}`, color: COLLEGES[player.college].color },
                { label: "XP", value: `+${r.xp}` },
                { label: "Best", value: Math.max(r.best, r.score) },
              ]}
              notes={notes}
            >
              <button onClick={() => setRound((n) => n + 1)} className="btn-glow w-full" style={{ "--c": COLLEGES[player.college].color }}>
                <RotateCcw size={17} /> {r.won || captured ? "Play again" : "Rematch now"}
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => shareDuel(r.score)} className="btn-ghost"><Send size={16} /> Duel a friend</button>
                <button onClick={() => navigate("/")} className="btn-ghost"><Map size={16} /> War Room</button>
              </div>
            </ResultScreen>
          );
        }}
      />
    </div>
  );
}
