import { useEffect, useMemo, useRef, useState } from "react";
import { rng } from "../lib/utils.js";
import { sfx } from "../lib/sound.js";
import { GameHud } from "./GameHud.jsx";

const ROUND_MS = 5000;
const RESIST_MS = 3500;
const INTRO_MS = 1300;
const ROUNDS = [
  { id: "attendance", title: "75% Attendance Panic", hint: "Tap fast. Keep attendance above 75%." },
  { id: "ad", title: "Fake Ad Sniper", hint: "Close the ad. Only one ✕ is real." },
  { id: "reverse", title: "Reverse Psychology", hint: "Whatever happens… don't click." },
];
const TAUNTS = ["DO NOT CLICK", "Free 500 PTS 👀", "Your crush liked this", "Click to bunk class", "Results are out!", "DO NOT CLICK"];

// Campus Troll Test: three 5-second student-life micro rounds (max 300).
export default function ChaosGame({ seed, onEnd, onScore, level = 1 }) {
  const L = Math.max(1, Math.min(5, level)) - 1;
  const resistMs = RESIST_MS + L * 300;
  const r = useMemo(() => rng("chaos-" + seed), [seed]);
  const realX = useMemo(() => Math.floor(rng("chaosx-" + seed)() * 4), [seed]);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState("intro"); // intro | play | done
  const [elapsed, setElapsed] = useState(0);
  const [total, setTotal] = useState(0);
  const [roundScore, setRoundScore] = useState(null);
  const [att, setAtt] = useState(84);
  const [xPos, setXPos] = useState(() => [[8, 8], [84, 8], [8, 78], [84, 78]]);
  const [taunt, setTaunt] = useState(0);
  const totalRef = useRef(0);
  const attRef = useRef(84);
  const aboveMs = useRef(0);
  const fakeHits = useRef(0);
  const startedAt = useRef(0);
  const settled = useRef(false);

  const meta = ROUNDS[round];
  const limit = meta?.id === "reverse" ? resistMs : ROUND_MS;

  const settle = (pts, note) => {
    if (settled.current) return;
    settled.current = true;
    totalRef.current += pts;
    setTotal(totalRef.current);
    onScore?.(totalRef.current);
    setRoundScore({ pts, note });
    setPhase("done");
    pts >= 60 ? sfx.claim() : sfx.miss();
    setTimeout(() => {
      if (round === ROUNDS.length - 1) onEnd(totalRef.current);
      else {
        setRound((n) => n + 1);
        setPhase("intro");
      }
    }, 1100);
  };

  // Round lifecycle
  useEffect(() => {
    if (phase !== "intro") return;
    settled.current = false;
    setRoundScore(null);
    setElapsed(0);
    attRef.current = 84;
    setAtt(84);
    aboveMs.current = 0;
    fakeHits.current = 0;
    const t = setTimeout(() => {
      startedAt.current = performance.now();
      setPhase("play");
      sfx.go();
    }, INTRO_MS);
    return () => clearTimeout(t);
  }, [phase, round]);

  useEffect(() => {
    if (phase !== "play") return;
    let raf;
    let last = performance.now();
    const loop = (now) => {
      const dt = now - last;
      last = now;
      const e = now - startedAt.current;
      setElapsed(e);
      if (meta.id === "attendance") {
        attRef.current = Math.max(0, attRef.current - dt * 0.016 * (1 + L * 0.15));
        if (attRef.current >= 75) aboveMs.current += dt;
        setAtt(attRef.current);
      }
      if (meta.id === "reverse") setTaunt(Math.floor(e / 650) % TAUNTS.length);
      if (e >= limit) {
        if (meta.id === "attendance") settle(Math.round((aboveMs.current / ROUND_MS) * 100), `${Math.round((aboveMs.current / ROUND_MS) * 100)}% of the time above 75%`);
        else if (meta.id === "ad") settle(0, "The ad won this time");
        else settle(100, "Iron willpower 🧘");
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, round]);

  const markPresent = () => {
    if (phase !== "play") return;
    attRef.current = Math.min(100, attRef.current + 3.6);
    setAtt(attRef.current);
    sfx.tap();
  };

  const dodge = (i) => {
    if (i === realX) return;
    setXPos((pos) => pos.map((p, j) => (j === i ? [6 + r() * 84, 6 + r() * 80] : p)));
  };

  const hitX = (i) => {
    if (phase !== "play") return;
    if (i === realX) {
      const pts = Math.max(10, Math.round(100 - elapsed / 55 - fakeHits.current * 15));
      settle(pts, `Closed in ${(elapsed / 1000).toFixed(2)}s`);
    } else {
      fakeHits.current += 1;
      sfx.miss();
      dodge(i);
    }
  };

  return (
    <div>
      <GameHud score={total} remaining={`${round + 1} / 3`} label="Round" color="#f472b6" />
      <div className="arena relative h-[56vh] max-h-[440px] min-h-[300px] select-none overflow-hidden rounded-[26px]">
        {phase === "intro" && (
          <div className="rise absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <p className="text-xs uppercase tracking-[0.25em] text-white/40">Round {round + 1}</p>
            <p className="mt-2 font-display text-3xl font-bold">{meta.title}</p>
            <p className="mt-2 text-white/60">{meta.hint}</p>
          </div>
        )}

        {phase === "done" && roundScore && (
          <div className="rise absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="font-display text-6xl font-bold text-pink-300">+{roundScore.pts}</p>
            <p className="mt-2 text-white/60">{roundScore.note}</p>
          </div>
        )}

        {phase === "play" && (
          <div className="absolute inset-x-5 top-4 h-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-pink-400" style={{ width: `${Math.max(0, 100 - (elapsed / limit) * 100)}%` }} />
          </div>
        )}

        {phase === "play" && meta.id === "attendance" && (
          <div className="flex h-full flex-col items-center justify-center gap-6 p-6">
            <div className="w-full max-w-xs">
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-white/60">Attendance</span>
                <span className={`font-display text-xl font-bold ${att >= 75 ? "text-emerald-300" : "text-red-400"}`}>{att.toFixed(1)}%</span>
              </div>
              <div className="relative h-4 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full transition-[width] duration-75" style={{ width: `${att}%`, background: att >= 75 ? "#34d399" : "#ef4444" }} />
                <div className="absolute inset-y-0 w-0.5 bg-white" style={{ left: "75%" }} />
              </div>
              {att < 75 && <p className="mt-2 text-center text-xs font-semibold text-red-400">DETAINED ALERT 🚨</p>}
            </div>
            <button onPointerDown={markPresent} className="press h-36 w-36 rounded-full bg-emerald-400 font-display text-lg font-bold text-black shadow-[0_0_50px_rgba(52,211,153,0.45)]">
              PRESENT!
            </button>
          </div>
        )}

        {phase === "play" && meta.id === "ad" && (
          <div className="absolute inset-0">
            <div className="absolute left-1/2 top-1/2 w-[78%] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-white/10 bg-gradient-to-br from-fuchsia-500/30 to-amber-400/20 p-6 text-center">
              <p className="text-[10px] uppercase tracking-[0.25em] text-white/50">Totally real ad</p>
              <p className="mt-2 font-display text-2xl font-bold">Earn ₹50,000/day from your hostel room!!!</p>
              <p className="mt-2 text-sm text-white/60">Scroll reels. Get rich. Trust us.</p>
            </div>
            {xPos.map(([x, y], i) => (
              <button
                key={i}
                onPointerEnter={() => dodge(i)}
                onPointerDown={() => hitX(i)}
                className={`absolute flex items-center justify-center rounded-full transition-all duration-150 ${i === realX ? "h-7 w-7 bg-white/10 text-xs text-white/50" : "h-11 w-11 bg-white text-xl font-bold text-black shadow-lg"}`}
                style={{ left: `${x}%`, top: `${y}%`, transform: "translate(-50%,-50%)" }}
                aria-label="close ad"
              >
                ✕
              </button>
            ))}
          </div>
        )}

        {phase === "play" && meta.id === "reverse" && (
          <div className="flex h-full flex-col items-center justify-center gap-4">
            <button
              onPointerDown={() => settle(0, "You clicked. Of course you did 😭")}
              className="bait press h-44 w-44 rounded-full bg-red-500 px-4 font-display text-lg font-bold leading-tight text-white"
            >
              {TAUNTS[taunt]}
            </button>
            <p className="text-sm text-white/40">Resist for {Math.max(0, (resistMs - elapsed) / 1000).toFixed(1)}s</p>
          </div>
        )}
      </div>
    </div>
  );
}
