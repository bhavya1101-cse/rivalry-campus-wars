import { useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CheckCircle2, Circle, Play, ArrowLeft, GraduationCap } from "lucide-react";
import { useGame } from "../store/GameContext.jsx";
import { TERRITORIES, TUTORIALS, GAMES } from "../data/world.js";
import { PLAYABLE } from "../games/index.js";
import ChallengeSession from "../components/ChallengeSession.jsx";
import ResultScreen from "../components/ResultScreen.jsx";
import { newSeed, pick } from "../lib/utils.js";

/** Tutorial card: picture + steps + practice button */
export function TutorialCard({ tid, done, onPractice, compact }) {
  const t = TUTORIALS[tid];
  return (
    <div className="panel overflow-hidden">
      <img src={t.img} alt={`How to play ${t.title}`} loading="lazy" className="w-full" />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="font-display text-lg font-bold">{t.title}</p>
          {done !== undefined && (done ? <CheckCircle2 size={20} className="shrink-0 text-emerald-300" /> : <Circle size={20} className="shrink-0 text-white/25" />)}
        </div>
        <p className="mt-1 text-sm text-rose-200/90">{t.goal}</p>
        {!compact && (
          <>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-white/70">
              {t.steps.map((s) => <li key={s}>{s}</li>)}
            </ol>
            <p className="mt-2 text-xs text-white/45">💡 {t.tip}</p>
          </>
        )}
        {onPractice && (
          <button onClick={onPractice} className="btn-ghost mt-4 w-full"><Play size={15} /> {tid === "streak" ? "Got it" : "Practice · no stakes"}</button>
        )}
      </div>
    </div>
  );
}

export default function Learn() {
  const { player, practiceDone } = useGame();
  const navigate = useNavigate();
  const done = player.tutorials || [];
  const ids = TERRITORIES.map((t) => t.id);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-white/40">Tutorials</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Learn all 10 territories</h1>
          <p className="mt-1 text-white/55">Read it, then practise once with nothing at stake. Finish all 10 for +300 PTS.</p>
        </div>
        <div className="glass flex items-center gap-3 px-4 py-3">
          <GraduationCap className="text-rose-300" size={20} />
          <p className="font-display text-xl font-bold">{done.length}<span className="text-white/40">/10 done</span></p>
        </div>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {ids.map((tid) => (
          <TutorialCard key={tid} tid={tid} done={done.includes(tid)}
            onPractice={() => (tid === "streak" ? practiceDone("streak") : navigate(`/practice/${tid}`))} />
        ))}
      </div>
    </div>
  );
}

/** Practice round: no pot, no energy — just learn the game */
export function Practice() {
  const { tid } = useParams();
  const navigate = useNavigate();
  const { practiceDone } = useGame();
  const t = TUTORIALS[tid];
  const game = useMemo(() => (t?.game === "random" ? pick(PLAYABLE) : t?.game), [tid]);
  const seed = useMemo(() => newSeed(), [tid]);
  if (!t || !GAMES[game]) return <p className="text-white/60">Tutorial not found. <Link to="/learn" className="underline">Back</Link></p>;

  return (
    <div>
      <button onClick={() => navigate("/learn")} className="mb-4 flex items-center gap-1.5 text-sm text-white/50 hover:text-white"><ArrowLeft size={16} /> Tutorials</button>
      <ChallengeSession
        game={game}
        seed={seed}
        color="#f43f5e"
        subtitle="Practice · nothing at stake"
        title={t.title.split(" · ")[1] || t.title}
        tutorial={t}
        level={tid === "arena" ? 2 : 1}
        onFinish={(score) => {
          practiceDone(tid);
          return { score };
        }}
        renderResult={(r, retry) => (
          <ResultScreen headline="Practice done ✓" sub="You're ready for the real battle." won color="#f43f5e" score={r.score}>
            <button onClick={() => navigate(`/play/${tid}`)} className="btn-glow w-full">Play it for real</button>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={retry} className="btn-ghost">Practise again</button>
              <button onClick={() => navigate("/learn")} className="btn-ghost">All tutorials</button>
            </div>
          </ResultScreen>
        )}
      />
    </div>
  );
}
