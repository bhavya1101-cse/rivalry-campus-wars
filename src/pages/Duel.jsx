import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Swords, Send, RotateCcw, Map } from "lucide-react";
import { useGame } from "../store/GameContext.jsx";
import { COLLEGES, GAMES, POTS } from "../data/world.js";
import ChallengeSession from "../components/ChallengeSession.jsx";
import ResultScreen, { titleNotes, potStat } from "../components/ResultScreen.jsx";
import { Avatar } from "../components/ui.jsx";
import { copy, shareLink, whatsapp, newSeed } from "../lib/utils.js";

// Async 1v1: the link carries the game, the seed and the challenger's score.
export default function Duel() {
  const [qs] = useSearchParams();
  const navigate = useNavigate();
  const { player, finishChallenge, sentDuel, notify } = useGame();
  const [started, setStarted] = useState(false);

  const game = GAMES[qs.get("g")] ? qs.get("g") : "reaction";
  const seed = qs.get("seed") || "duel";
  const theirScore = Number(qs.get("s") || 0);
  const name = qs.get("n") || "A rival";
  const col = COLLEGES[qs.get("c")] ? qs.get("c") : "VNR";
  const av = qs.get("a") || "👾";
  const pot = POTS.includes(Number(qs.get("p"))) ? Number(qs.get("p")) : POTS[0];
  const color = COLLEGES[player.college].color;

  const send = async (score, sameSeed = true) => {
    const s = sameSeed ? seed : newSeed();
    const url = shareLink(`/duel?g=${game}&seed=${s}&s=${score}&n=${encodeURIComponent(player.tag)}&c=${player.college}&a=${encodeURIComponent(player.avatar)}&p=${pot}`);
    const text = sameSeed
      ? `⚔️ ${player.tag} answered your RIVALRY duel with ${score}. Your move: ${url}`
      : `⚔️ Revenge duel! I scored ${score} in ${GAMES[game].name}. Beat me: ${url}`;
    sentDuel();
    if (navigator.share) {
      try { await navigator.share({ title: "RIVALRY duel", text, url }); return; } catch { /* fall back */ }
    }
    (await copy(text)) ? notify("Duel link copied!") : window.open(whatsapp(text), "_blank");
  };

  if (!started)
    return (
      <div className="rise mx-auto max-w-md pt-6 text-center">
        <p className="text-xs uppercase tracking-[0.25em] text-white/40">Duel challenge</p>
        <div className="mt-6 flex items-center justify-center gap-5">
          <div className="text-center">
            <Avatar emoji={av} color={COLLEGES[col].color} size={72} />
            <p className="mt-2 font-semibold">{name}</p>
            <p className="text-xs" style={{ color: COLLEGES[col].color }}>{col}</p>
          </div>
          <Swords className="text-white/40" />
          <div className="text-center">
            <Avatar emoji={player.avatar} color={color} size={72} />
            <p className="mt-2 font-semibold">{player.tag}</p>
            <p className="text-xs" style={{ color }}>{player.college}</p>
          </div>
        </div>
        <h1 className="mt-8 font-display text-3xl font-bold">Beat {theirScore}</h1>
        <p className="mt-2 text-white/60">{GAMES[game].name} · same round, pure skill · {pot.toLocaleString("en-IN")} PTS pot</p>
        <button onClick={() => setStarted(true)} className="btn-glow mt-8 w-full" style={{ "--c": color }}>Accept duel</button>
        <button onClick={() => navigate("/")} className="mt-2 w-full py-2 text-sm text-white/40 hover:text-white/70">Not now</button>
      </div>
    );

  return (
    <ChallengeSession
      game={game}
      seed={seed}
      color={color}
      subtitle={`Duel vs ${name}`}
      title={`Beat ${theirScore}`}
      rival={{ name, color: COLLEGES[col].color, score: theirScore }}
      stakes={{ enabled: true, fixedPot: pot }}
      onFinish={(score, stake) => finishChallenge({ game, score, target: theirScore + 1, mode: "duel", label: `Duel vs ${name}`, ...stake })}
      renderResult={(r, retry) => (
        <ResultScreen
          headline={r.won ? "You won the duel" : "Duel lost"}
          sub={r.won ? `${name} needs revenge now.` : `${theirScore - r.score + 1} points short of beating ${name}.`}
          won={r.won}
          color={color}
          score={r.score}
          celebrateIt={r.won}
          stats={[
            potStat(r.pot),
            { label: "You", value: r.score, color },
            { label: name.slice(0, 10), value: theirScore, color: COLLEGES[col].color },
          ]}
          notes={[r.fuel && { icon: "flame", text: "Comeback fuel: +20% energy on your next war challenge." }, ...titleNotes(r.newTitles)]}
        >
          <button onClick={() => send(r.score, true)} className="btn-glow w-full" style={{ "--c": color }}>
            <Send size={17} /> {r.won ? `Send result to ${name}` : "Send your score back"}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={retry} className="btn-ghost"><RotateCcw size={16} /> Try again</button>
            <button onClick={() => navigate("/")} className="btn-ghost"><Map size={16} /> War Room</button>
          </div>
        </ResultScreen>
      )}
    />
  );
}
