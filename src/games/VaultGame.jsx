import { useEffect, useRef, useState } from "react";
import { sfx } from "../lib/sound.js";
import { GameHud } from "./GameHud.jsx";

const TARGET = 3.0;
const HIDE_AT = 1.2;
const FUSE = 6.0;
const WIRES = [
  { name: "Red", color: "#ef4444" },
  { name: "Blue", color: "#60a5fa" },
  { name: "Yellow", color: "#facc15" },
];

// Blind Defuse: the timer hides at 1.20s. Count in your head and cut at exactly 3.00s. 3 wires, max 300.
export default function VaultGame({ onEnd, onScore, level = 1 }) {
  const L = Math.max(1, Math.min(5, level)) - 1;
  const HIDE = Math.max(0.6, HIDE_AT - L * 0.15);
  const STRICT = 120 + L * 25;
  const [wire, setWire] = useState(0);
  const [phase, setPhase] = useState("arm"); // arm | live | cut
  const [t, setT] = useState(0);
  const [glitch, setGlitch] = useState("?.??");
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const start = useRef(0);
  const totalRef = useRef(0);
  const cutRef = useRef(false);

  useEffect(() => {
    if (phase !== "arm") return;
    cutRef.current = false;
    setT(0);
    const id = setTimeout(() => {
      start.current = performance.now();
      setPhase("live");
      sfx.go();
    }, 1100);
    return () => clearTimeout(id);
  }, [phase, wire]);

  useEffect(() => {
    if (phase !== "live") return;
    let raf;
    let lastPulse = 0;
    let glitched = false;
    const loop = () => {
      const s = (performance.now() - start.current) / 1000;
      setT(s);
      if (s < HIDE && s - lastPulse >= 0.4) {
        lastPulse = s;
        sfx.pulse();
      }
      if (s >= HIDE) {
        if (!glitched) {
          glitched = true;
          sfx.glitch();
        }
        if (Math.random() < 0.15) setGlitch(["?.??", "?.?7", "2.??", "#.##", "?.??"][Math.floor(Math.random() * 5)]);
      }
      if (s >= FUSE) return finish(null);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, wire]);

  const finish = (cutAt) => {
    if (cutRef.current) return;
    cutRef.current = true;
    const off = cutAt === null ? null : Math.abs(cutAt - TARGET);
    const pts = off === null ? 0 : Math.max(0, Math.round(100 - off * STRICT));
    totalRef.current += pts;
    setTotal(totalRef.current);
    onScore?.(totalRef.current);
    setResults((r) => [...r, { cutAt, off, pts }]);
    setPhase("cut");
    if (off === null || off > 0.6) sfx.bomb();
    else sfx.claim();
    setTimeout(() => {
      if (wire === WIRES.length - 1) onEnd(totalRef.current);
      else {
        setWire((w) => w + 1);
        setPhase("arm");
      }
    }, 1500);
  };

  const cut = () => phase === "live" && finish((performance.now() - start.current) / 1000);

  const last = results[results.length - 1];
  const w = WIRES[wire];
  const shown = phase === "live" ? (t < HIDE ? t.toFixed(2) : glitch) : phase === "cut" && last ? (last.cutAt === null ? "BOOM" : last.cutAt.toFixed(2)) : "0.00";

  return (
    <div>
      <GameHud score={total} remaining={`${wire + 1} / 3`} label="Wire" color={w.color} />
      <div className="arena flex h-[56vh] max-h-[440px] min-h-[300px] select-none flex-col items-center justify-center gap-6 rounded-[26px] p-6">
        <p className="text-sm text-white/50">
          {phase === "arm" ? `Arming ${w.name.toLowerCase()} wire…` : phase === "live" ? "Count to 3.00 in your head" : last?.cutAt === null ? "Too late!" : `${last.off.toFixed(2)}s off · +${last.pts}`}
        </p>
        <div className={`rounded-3xl border border-white/10 bg-black/50 px-8 py-5 font-mono text-6xl font-bold tabular-nums tracking-wider ${phase === "live" && t >= HIDE ? "glitch text-red-400" : "text-white"}`}>
          {shown}
          <span className="text-2xl text-white/40">s</span>
        </div>
        <div className="h-3 w-full max-w-xs rounded-full" style={{ background: w.color, boxShadow: `0 0 24px ${w.color}`, opacity: phase === "cut" ? 0.25 : 1 }} />
        <button onPointerDown={cut} disabled={phase !== "live"} className="press rounded-2xl bg-white px-10 py-4 font-display text-lg font-bold text-black">
          ✂ CUT {w.name.toUpperCase()}
        </button>
      </div>
    </div>
  );
}
