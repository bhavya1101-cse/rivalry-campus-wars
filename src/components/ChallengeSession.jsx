import { useEffect, useMemo, useRef, useState } from "react";
import { Play, Zap, ShieldAlert, RotateCcw, BatteryLow, BookOpen, ChevronDown, Lock } from "lucide-react";
import { GAME_COMPONENTS } from "../games/index.js";
import { GAMES, POTS, potMath, LEVELS } from "../data/world.js";
import { sfx } from "../lib/sound.js";
import { rng, fmt } from "../lib/utils.js";
import { useGame } from "../store/GameContext.jsx";

const CURSE_GAMES = ["reaction", "logic", "memory"];

/**
 * Intro (pot tier) → 3-2-1 → game (ghost bar, curses, FairPlay Sentinel) → result.
 * onFinish(score, { pot, revenge }) returns the summary; renderResult(summary, retry) draws it.
 */
export default function ChallengeSession({
  game, seed, color, title, subtitle, targetText, badges = [],
  rival, stakes = { enabled: false }, curses = false, onFinish, renderResult,
  level = 1, levelPicker = null, tutorial = null,
}) {
  const [showHow, setShowHow] = useState(false);
  const { canStake, flagCheat, flash, player } = useGame();
  const [phase, setPhase] = useState("intro");
  const [count, setCount] = useState(3);
  const [summary, setSummary] = useState(null);
  const [runKey, setRunKey] = useState(0);
  const [pot, setPot] = useState(stakes.fixedPot || POTS[0]);
  const [live, setLive] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [flip, setFlip] = useState(false);
  const [battery, setBattery] = useState(false);
  const [flag, setFlag] = useState(null);
  const startAt = useRef(0);
  const taps = useRef([]);
  const flagged = useRef(false);
  const Game = GAME_COMPONENTS[game];
  const meta = GAMES[game];
  const math = potMath(pot, !!stakes.revenge);

  // One sabotage curse per battle, at a seeded moment
  const curse = useMemo(() => {
    if (!curses || !CURSE_GAMES.includes(game)) return null;
    const r = rng("curse-" + seed + runKey);
    return { kind: r() < 0.5 ? "flip" : "battery", at: meta.ghostMs * (0.25 + r() * 0.3) };
  }, [seed, runKey, game, curses]);

  // Countdown
  useEffect(() => {
    if (phase !== "count") return;
    if (count === 0) {
      sfx.go();
      startAt.current = performance.now();
      taps.current = [];
      flagged.current = false;
      setLive(0);
      setElapsed(0);
      setPhase("play");
      return;
    }
    sfx.tick();
    const t = setTimeout(() => setCount((c) => c - 1), 650);
    return () => clearTimeout(t);
  }, [phase, count]);

  // Clock for ghost bar + curse trigger
  useEffect(() => {
    if (phase !== "play") return;
    let fired = false;
    const id = setInterval(() => {
      const e = performance.now() - startAt.current;
      setElapsed(e);
      if (curse && !fired && e >= curse.at) {
        fired = true;
        sfx.glitch();
        const who = rival?.name || "Your rival";
        if (curse.kind === "flip") {
          setFlip(true);
          flash(`${who} cast Screen Flip`, { kind: "revenge", sub: "Sabotage curse · 3 seconds" });
          setTimeout(() => setFlip(false), 3000);
        } else setBattery(true);
      }
    }, 100);
    return () => clearInterval(id);
  }, [phase, runKey]);

  // FairPlay Sentinel: tab switches + auto-clicker speed
  useEffect(() => {
    if (phase !== "play") return;
    const trip = (reason) => {
      if (flagged.current) return;
      flagged.current = true;
      setFlag(reason);
      setBattery(false);
      setFlip(false);
      setPhase("flagged");
      flagCheat(reason, stakes.enabled ? math.stake : 0);
    };
    const onVis = () => document.hidden && trip("Tab switch detected during a live match");
    const onTap = () => {
      const now = performance.now();
      taps.current = [...taps.current.filter((t) => now - t < 140), now];
      if (taps.current.length >= 5) trip("Inhuman tap speed — 5 taps in under 140ms");
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pointerdown", onTap, true);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointerdown", onTap, true);
    };
  }, [phase, runKey]);

  const begin = () => {
    if (stakes.enabled && !canStake(math.stake)) return;
    sfx.tap();
    setCount(3);
    setPhase("count");
  };

  const end = (score) => {
    if (flagged.current) return;
    setBattery(false);
    setFlip(false);
    const s = onFinish(score, stakes.enabled ? { pot, revenge: !!stakes.revenge } : {});
    setSummary(s);
    setPhase("result");
  };

  const retry = () => {
    setSummary(null);
    setFlag(null);
    setRunKey((k) => k + 1);
    setPhase("intro");
  };

  if (phase === "intro")
    return (
      <div className="rise mx-auto max-w-md pt-4 text-center">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[26px]" style={{ background: `${color}1f`, boxShadow: `0 0 60px ${color}40` }}>
          <Zap size={34} style={{ color }} />
        </div>
        <p className="text-xs uppercase tracking-[0.25em] text-white/40">{subtitle}</p>
        <h1 className="mt-2 font-display text-3xl font-bold">{title}</h1>
        <p className="mt-2 text-white/60">{meta.verb}</p>
        {levelPicker && (
          <div className="glass mt-5 p-4 text-left">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold">Territory level</p>
              <p className="text-xs" style={{ color: LEVELS[level - 1].color }}>{LEVELS[level - 1].name} · {Math.round((1 + (level - 1) * 0.25) * 100)}% energy</p>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {LEVELS.map((l) => {
                const locked = l.n > levelPicker.max;
                return (
                  <button key={l.n} disabled={locked} onClick={() => { levelPicker.onPick(l.n); sfx.tap(); }}
                    className={`press flex flex-col items-center rounded-xl py-2 text-xs font-bold ${level === l.n ? "bg-white text-black" : "bg-white/[0.06] text-white/60"}`}>
                    {locked ? <Lock size={13} className="my-0.5" /> : <span className="text-sm">{"★".repeat(Math.min(l.n, 3))}{l.n > 3 ? `+${l.n - 3}` : ""}</span>}
                    <span className="mt-0.5 text-[10px] font-semibold">{l.name}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[11px] text-white/40">Win at your highest level to unlock the next. Harder levels pay more energy & XP.</p>
          </div>
        )}
        {targetText && <p className="glass mt-3 px-4 py-3 text-sm text-white/80">{targetText}</p>}
        {tutorial && (
          <div className="glass mt-3 overflow-hidden text-left">
            <button onClick={() => setShowHow((v) => !v)} className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold">
              <span className="flex items-center gap-2"><BookOpen size={15} className="text-rose-300" /> How to play</span>
              <ChevronDown size={16} className={`transition ${showHow ? "rotate-180" : ""}`} />
            </button>
            {showHow && (
              <div className="rise border-t border-white/[0.06] p-4">
                <img src={tutorial.img} alt={tutorial.title} className="w-full rounded-2xl" />
                <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-white/75">
                  {tutorial.steps.map((st) => <li key={st}>{st}</li>)}
                </ol>
                <p className="mt-2 text-xs text-rose-200/80">💡 {tutorial.tip}</p>
              </div>
            )}
          </div>
        )}

        {stakes.enabled && (
          <div className="glass mt-3 p-4 text-left">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold">{stakes.revenge ? "Revenge pot" : "Match pot"}</p>
              <p className="text-xs text-white/40">Balance {fmt(player.pts)} PTS</p>
            </div>
            {!stakes.fixedPot && (
              <div className="grid grid-cols-4 gap-1.5">
                {POTS.map((p) => (
                  <button key={p} onClick={() => { setPot(p); sfx.tap(); }}
                    className={`press rounded-xl py-2 text-sm font-bold transition ${pot === p ? "bg-white text-black" : "bg-white/[0.06] text-white/60"}`}>
                    {p >= 1000 ? `${p / 1000}K` : p}
                  </button>
                ))}
              </div>
            )}
            <div className="mt-3 space-y-1 text-sm">
              <p className="flex justify-between text-white/60"><span>You stake</span><span className="font-semibold text-white">{fmt(math.stake)}</span></p>
              {stakes.revenge && <p className="flex justify-between text-white/60"><span>2× revenge bonus</span><span className="font-semibold text-red-300">+{fmt(math.bonus)}</span></p>}
              <p className="flex justify-between text-white/60"><span>Winner takes</span><span className="font-semibold" style={{ color }}>{fmt(math.payout)} PTS</span></p>
            </div>
          </div>
        )}

        {badges.length > 0 && (
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {badges.map((b) => (
              <span key={b} className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: `${color}1f`, color }}>{b}</span>
            ))}
          </div>
        )}
        <button onClick={begin} className="btn-glow mt-6 w-full" style={{ "--c": color }}>
          <Play size={18} fill="currentColor" /> {stakes.enabled ? `Stake ${fmt(math.stake)} & start` : "Start"}
        </button>
      </div>
    );

  if (phase === "count")
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <span key={count} className="countdown font-display text-8xl font-bold" style={{ color }}>{count}</span>
      </div>
    );

  if (phase === "flagged")
    return (
      <div className="rise mx-auto max-w-md pt-6 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-red-500/15 shadow-[0_0_70px_rgba(239,68,68,0.35)]">
          <ShieldAlert size={36} className="text-red-400" />
        </div>
        <p className="mt-6 text-xs uppercase tracking-[0.25em] text-red-300">FairPlay Sentinel</p>
        <h1 className="mt-2 font-display text-3xl font-bold">Match invalidated</h1>
        <p className="mt-2 text-white/60">{flag}</p>
        <div className="glass mt-6 space-y-1 p-4 text-left text-sm text-white/70">
          <p>• Score voided — no energy added</p>
          {stakes.enabled && <p>• Stake of {fmt(math.stake)} PTS forfeited</p>}
          <p>• FairPlay trust score reduced</p>
        </div>
        <button onClick={retry} className="btn-glow mt-6 w-full" style={{ "--c": color }}><RotateCcw size={17} /> Play fair again</button>
      </div>
    );

  if (phase === "play") {
    const rivalNow = rival ? Math.min(1, elapsed / meta.ghostMs) * rival.score : 0;
    const scale = Math.max(rival?.score || 0, live, 1) * 1.08;
    return (
      <div className="mx-auto max-w-2xl">
        {rival && (
          <div className="glass mb-3 space-y-2 px-4 py-3">
            {[
              { name: "You", v: live, c: color },
              { name: rival.name, v: Math.round(rivalNow), c: rival.color, ghost: true },
            ].map((b) => (
              <div key={b.name} className="flex items-center gap-3 text-xs">
                <span className={`w-20 truncate ${b.ghost ? "text-white/50" : "font-semibold"}`}>{b.ghost ? "👻 " : ""}{b.name}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full transition-all duration-200" style={{ width: `${(b.v / scale) * 100}%`, background: b.c, opacity: b.ghost ? 0.7 : 1 }} />
                </div>
                <span className="w-10 text-right font-display font-bold tabular-nums">{b.v}</span>
              </div>
            ))}
          </div>
        )}
        <div className={`curse-wrap ${flip ? "flipped" : ""}`}>
          <Game key={runKey} seed={seed} color={color} onEnd={end} onScore={setLive} level={level} />
        </div>

        {battery && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-6 backdrop-blur-[2px]">
            <div className="ios-alert w-full max-w-[270px] overflow-hidden text-center">
              <div className="px-4 pb-4 pt-5">
                <BatteryLow className="mx-auto mb-2 text-red-500" size={30} />
                <p className="text-[17px] font-semibold text-white">Low Battery</p>
                <p className="mt-1 text-[13px] text-white/75">1% of battery remaining</p>
              </div>
              <div className="grid grid-cols-2 border-t border-white/15 text-[17px]">
                <button onPointerDown={() => { setBattery(false); flash(`Sabotage by ${rival?.name || "a rival"} 😈`, { kind: "revenge", sub: "Fake battery alert — nice try" }); }} className="border-r border-white/15 py-3 text-[#0a84ff]">Close</button>
                <button onPointerDown={() => { setBattery(false); flash(`Sabotage by ${rival?.name || "a rival"} 😈`, { kind: "revenge", sub: "There is no Low Power Mode here" }); }} className="py-3 font-semibold text-[#0a84ff]">Low Power</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return renderResult(summary, retry);
}
