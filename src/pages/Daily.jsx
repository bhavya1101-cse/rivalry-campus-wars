import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useGame } from "../store/GameContext.jsx";
import { GAMES, DAILY_RUN, DAILY_RUN_PTS, DAILY_RUN_BONUS } from "../data/world.js";
import { botScore } from "../games/index.js";
import ChallengeSession from "../components/ChallengeSession.jsx";
import ResultScreen from "../components/ResultScreen.jsx";
import { today } from "../lib/utils.js";

const ICON = { reaction: "⚡", memory: "🧠", vault: "💣", chaos: "🤡", logic: "🔢", color: "🎨", grid: "🔍" };
export const dayNumber = () => Math.floor((Date.now() - new Date("2026-12-01").getTime()) / 86400000) + 1;
const cityAvg = (game) => Math.round(botScore(game, "daily-" + today()) * 0.9);

/** "Today's Run" card for the War Room — same 5 rounds for everyone, new every midnight */
export function TodaysRun() {
  const { player } = useGame();
  const navigate = useNavigate();
  const run = player.dailyRun?.date === today() ? player.dailyRun.done : {};
  const count = DAILY_RUN.filter((g) => run[g] !== undefined).length;
  const next = DAILY_RUN.find((g) => run[g] === undefined);
  return (
    <div className="panel p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">Daily #{dayNumber()} · same for everyone</p>
          <p className="mt-1 font-display text-xl font-bold">Today's Run</p>
        </div>
        <p className="text-sm text-white/50">{count}/5 {player.runStreak ? `· 🔥 ${player.runStreak}-day run streak` : ""}</p>
      </div>
      <div className="mt-4 grid grid-cols-5 gap-2">
        {DAILY_RUN.map((g) => {
          const done = run[g] !== undefined;
          return (
            <button key={g} onClick={() => navigate(`/daily/${g}`)}
              className={`press flex aspect-square flex-col items-center justify-center rounded-2xl text-2xl ${done ? "bg-emerald-400/15 ring-1 ring-emerald-300/50" : "bg-white/[0.06] hover:bg-white/10"}`}>
              {done ? <CheckCircle2 className="text-emerald-300" size={22} /> : ICON[g]}
              <span className="mt-1 text-[10px] font-semibold text-white/50">{done ? run[g] : GAMES[g].name.split(" ")[0]}</span>
            </button>
          );
        })}
      </div>
      {next ? (
        <button onClick={() => navigate(`/daily/${next}`)} className="btn-glow mt-4 w-full">
          Play {GAMES[next].name} · +{DAILY_RUN_PTS} PTS
        </button>
      ) : (
        <p className="mt-4 rounded-2xl bg-emerald-400/10 px-4 py-3 text-center text-sm text-emerald-200">Run complete! New rounds at midnight.</p>
      )}
      <p className="mt-2 text-center text-[11px] text-white/40">Finish all 5 for a +{DAILY_RUN_BONUS} PTS bonus</p>
    </div>
  );
}

export default function Daily() {
  const { game } = useParams();
  const navigate = useNavigate();
  const { dailyRunDone } = useGame();
  if (!DAILY_RUN.includes(game)) return <p className="text-white/60">Not in today's run. <Link to="/" className="underline">Back</Link></p>;
  const avg = cityAvg(game);

  return (
    <div>
      <button onClick={() => navigate("/")} className="mb-4 flex items-center gap-1.5 text-sm text-white/50 hover:text-white"><ArrowLeft size={16} /> War Room</button>
      <ChallengeSession
        key={game}
        game={game}
        seed={`daily-${today()}-${game}`}
        color="#f43f5e"
        subtitle={`Daily #${dayNumber()} · everyone plays this exact round`}
        title={GAMES[game].name}
        targetText={`Hyderabad average today: ${avg}. Beat it!`}
        rival={{ name: "Hyd average", color: "#fda4af", score: avg }}
        onFinish={(score) => ({ score, ...dailyRunDone(game, score, avg) })}
        renderResult={(r, retry) => {
          const nextG = DAILY_RUN[DAILY_RUN.indexOf(game) + 1];
          return (
            <ResultScreen
              headline={r.beat ? "Above average!" : "Round done"}
              sub={r.first ? `+${DAILY_RUN_PTS} PTS${r.complete ? ` · Run complete +${DAILY_RUN_BONUS}` : ""}` : "Best score saved (reward already claimed today)"}
              won={r.beat}
              color="#f43f5e"
              score={r.score}
              celebrateIt={r.complete}
              stats={[{ label: "You", value: r.score }, { label: "Hyd avg", value: avg }, { label: "Daily", value: `#${dayNumber()}` }]}
            >
              {nextG ? (
                <button onClick={() => navigate(`/daily/${nextG}`)} className="btn-glow w-full">Next: {GAMES[nextG].name}</button>
              ) : (
                <button onClick={() => navigate("/")} className="btn-glow w-full">Back to the war</button>
              )}
              <button onClick={retry} className="btn-ghost w-full">Try again (best score counts)</button>
            </ResultScreen>
          );
        }}
      />
    </div>
  );
}
