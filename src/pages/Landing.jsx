import { useState } from "react";
import { ArrowRight, Swords, Siren, Users } from "lucide-react";
import { useGame } from "../store/GameContext.jsx";
import { AVATARS, COLLEGES, COLLEGE_IDS } from "../data/world.js";
import { Mark } from "../components/Logo.jsx";

const POINTS = [
  { icon: Swords, title: "Fight for your college", text: "Every game you win adds energy to your college's territory." },
  { icon: Siren, title: "Losing starts a rivalry", text: "Lose ground and the Revenge Protocol gives you 10 minutes and 2× energy to strike back." },
  { icon: Users, title: "Stake, duel, climb", text: "Pick a match pot, challenge friends with one link, win tournaments." },
];

export default function Landing() {
  const { join } = useGame();
  const [step, setStep] = useState(0);
  const [tag, setTag] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [college, setCollege] = useState("BVRIT");
  const color = COLLEGES[college].color;

  const params = new URLSearchParams(window.location.search);
  const invitedBy = params.get("n");

  if (step === 0)
    return (
      <div className="hero-bg min-h-screen">
        <div className="container-x flex min-h-screen flex-col justify-center py-16">
          <div className="rise max-w-2xl">
            <div className="mb-8 flex items-center gap-3">
              <Mark size={40} />
              <span className="font-display text-xl font-bold tracking-[0.2em]">RIVALRY</span>
            </div>
            {invitedBy && <p className="mb-4 text-sm text-cyan-300">{invitedBy} challenged you. Join the war to accept.</p>}
            <h1 className="font-display text-5xl font-bold leading-[1.02] md:text-7xl">
              The Campus <span className="text-gradient">Wars</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-white/60">
              Your college. Your squad. Your territory. Play 30-second battles, capture the campus map, and never let a loss go unanswered.
            </p>
            <button onClick={() => setStep(1)} className="btn-glow mt-10 px-8 text-base" style={{ "--c": "#22d3ee" }}>
              Enter the war <ArrowRight size={18} />
            </button>
          </div>

          <div className="mt-20 grid gap-4 md:grid-cols-3">
            {POINTS.map((p, i) => (
              <div key={p.title} className="panel rise p-5" style={{ animationDelay: `${150 + i * 80}ms` }}>
                <p.icon size={20} className="text-cyan-300" />
                <p className="mt-4 font-semibold">{p.title}</p>
                <p className="mt-1 text-sm text-white/50">{p.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 text-xs text-white/30">Built for st. Product Hackathon 2026 · Challenge 01: st. Arena</p>
        </div>
      </div>
    );

  return (
    <div className="hero-bg min-h-screen">
      <div className="container-x flex min-h-screen items-center justify-center py-12">
        <div className="glass-strong rise w-full max-w-md p-7">
          <p className="text-xs uppercase tracking-[0.25em] text-white/40">Step {step} of 2</p>

          {step === 1 ? (
            <>
              <h2 className="mt-2 font-display text-2xl font-bold">Create your legend</h2>
              <label className="mt-6 block text-sm text-white/60">Gamer tag</label>
              <input
                autoFocus
                maxLength={16}
                value={tag}
                onChange={(e) => setTag(e.target.value.replace(/\s/g, ""))}
                placeholder="e.g. ShadowStriker"
                className="field mt-2"
              />
              <label className="mt-6 block text-sm text-white/60">Pick your avatar</label>
              <div className="mt-2 grid grid-cols-6 gap-2">
                {AVATARS.map((a) => (
                  <button key={a} onClick={() => setAvatar(a)}
                    className={`aspect-square rounded-2xl text-2xl transition ${avatar === a ? "bg-white/15 ring-2 ring-cyan-300" : "bg-white/[0.04] hover:bg-white/10"}`}>
                    {a}
                  </button>
                ))}
              </div>
              <button disabled={tag.length < 3} onClick={() => setStep(2)} className="btn-glow mt-8 w-full" style={{ "--c": "#22d3ee" }}>
                Next <ArrowRight size={18} />
              </button>
              {tag.length > 0 && tag.length < 3 && <p className="mt-2 text-center text-xs text-white/40">At least 3 characters</p>}
            </>
          ) : (
            <>
              <h2 className="mt-2 font-display text-2xl font-bold">Choose your faction</h2>
              <p className="mt-1 text-sm text-white/50">12 Hyderabad colleges. Every point you win goes to yours.</p>
              <div className="mt-6 grid grid-cols-3 gap-2">
                {COLLEGE_IDS.map((id) => {
                  const c = COLLEGES[id];
                  const on = college === id;
                  return (
                    <button key={id} onClick={() => setCollege(id)} title={c.full}
                      className="press flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 transition"
                      style={{ borderColor: on ? c.color : "rgba(255,255,255,0.08)", background: on ? `${c.color}1a` : "rgba(255,255,255,0.03)" }}>
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color, boxShadow: `0 0 12px ${c.color}` }} />
                      <span className="text-sm font-semibold">{c.name}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 truncate text-center text-xs text-white/45">{COLLEGES[college].full}</p>
              <button onClick={() => join({ tag, avatar, college })} className="btn-glow mt-8 w-full" style={{ "--c": color }}>
                Join {COLLEGES[college].name} <ArrowRight size={18} />
              </button>
              <button onClick={() => setStep(1)} className="mt-2 w-full py-2 text-sm text-white/40 hover:text-white/70">Back</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
