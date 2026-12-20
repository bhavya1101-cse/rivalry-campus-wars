import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { COLLEGE_IDS, COLLEGES, TERRITORIES, BOT_NAMES, AVATARS, tierFor } from "../data/world.js";
import { rng, code, today, pick } from "../lib/utils.js";
import { sfx } from "../lib/sound.js";

const KEY = "rivalry-save-v1";
const TICK_MS = 5000;
const REVENGE_MS = 10 * 60 * 1000;
const Ctx = createContext(null);

// ---------- helpers ----------
const ownerOf = (energy) => Object.entries(energy).sort((a, b) => b[1] - a[1])[0][0];
const yesterday = () => new Date(Date.now() - 86400000).toISOString().slice(0, 10);

function freshMissions() {
  return {
    day: today(),
    items: [
      { id: "play", label: "Play 3 challenges", goal: 3, progress: 0, xp: 60, coins: 40, claimed: false },
      { id: "energy", label: "Earn 600 energy for your college", goal: 600, progress: 0, xp: 80, coins: 60, claimed: false },
      { id: "duel", label: "Challenge a friend to a duel", goal: 1, progress: 0, xp: 50, coins: 50, claimed: false },
    ],
  };
}

function freshWorld(college) {
  const r = rng(college + Date.now());
  const territories = {};
  TERRITORIES.forEach((t, i) => {
    // Your college starts holding 2 territories; others are shared out
    const owner = i === 0 || i === 4 ? college : COLLEGE_IDS.filter((c) => c !== college)[i % 4];
    const energy = {};
    COLLEGE_IDS.forEach((c) => (energy[c] = Math.round(300 + r() * 500)));
    energy[owner] = Math.round(1100 + r() * 300);
    // keep one rival close behind so battles feel alive
    const rival = COLLEGE_IDS.filter((c) => c !== owner)[Math.floor(r() * 4)];
    energy[rival] = energy[owner] - Math.round(80 + r() * 220);
    territories[t.id] = { energy, owner };
  });
  return {
    territories,
    feed: [{ t: Date.now(), text: "The Campus Wars have begun", col: college, kind: "info" }],
    revenge: null,
    lastTick: Date.now(),
    scriptAttackAt: null,
    scriptDone: false,
  };
}

function freshSquadMembers(r) {
  return Array.from({ length: 3 }, () => ({
    name: pick(BOT_NAMES, r) + Math.floor(r() * 90 + 10),
    avatar: pick(AVATARS, r),
    energy: Math.round(r() * 400),
  }));
}

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

// ---------- world simulation (rival colleges keep fighting) ----------
function simulateTick(state, events, { scripted = false } = {}) {
  const w = state.world;
  const me = state.player.college;
  const r = Math.random;

  let attacker, tid, amount;
  if (scripted) {
    // Guaranteed attack on one of your territories (for the Revenge Protocol moment)
    const mine = TERRITORIES.filter((t) => w.territories[t.id].owner === me && t.id !== "streak");
    if (!mine.length) return;
    tid = pick(mine).id;
    const terr = w.territories[tid];
    attacker = Object.entries(terr.energy).filter(([c]) => c !== me).sort((a, b) => b[1] - a[1])[0][0];
    amount = terr.energy[me] - terr.energy[attacker] + 60 + Math.round(r() * 80);
  } else {
    attacker = pick(COLLEGE_IDS);
    const targets = TERRITORIES.filter((t) => t.id !== "streak");
    // rivals target your college's land more often
    const mine = targets.filter((t) => w.territories[t.id].owner === me && attacker !== me);
    tid = mine.length && r() < 0.45 ? pick(mine).id : pick(targets).id;
    amount = Math.round(20 + r() * (attacker === me ? 70 : 90));
  }

  const terr = w.territories[tid];
  const before = terr.owner;
  terr.energy[attacker] += amount;
  const after = ownerOf(terr.energy);
  const tname = TERRITORIES.find((t) => t.id === tid).name;

  if (after !== before) {
    terr.owner = after;
    w.feed.unshift({ t: Date.now(), text: `${after} captured ${tname} from ${before}`, col: after, kind: "capture" });
    if (before === me) events.push({ type: "lost", tid, from: after });
    if (after === me) events.push({ type: "teamCapture", tid });
  } else if (r() < 0.35) {
    w.feed.unshift({
      t: Date.now(),
      text: attacker === before ? `${attacker} reinforced ${tname}` : `${attacker} is attacking ${tname}`,
      col: attacker,
      kind: attacker === before ? "info" : "attack",
    });
  }
  w.feed = w.feed.slice(0, 40);

  // squadmates contribute too
  if (state.squad && r() < 0.4) {
    const m = pick(state.squad.members);
    m.energy += Math.round(10 + r() * 40);
  }
}

export function GameProvider({ children }) {
  const [state, setState] = useState(() => load() || { player: null });
  const [toast, setToast] = useState(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const notify = useCallback((msg, kind = "info") => {
    setToast({ msg, kind, id: Date.now() });
    setTimeout(() => setToast((t) => (t && Date.now() - t.id > 2900 ? null : t)), 3000);
  }, []);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  // Apply events (lost territory => Revenge Protocol)
  const handleEvents = (s, events, silent = false) => {
    for (const e of events) {
      if (e.type === "lost" && (!s.world.revenge || s.world.revenge.endsAt < Date.now())) {
        s.world.revenge = { tid: e.tid, from: e.from, endsAt: Date.now() + REVENGE_MS };
        if (!silent) {
          sfx.alarm();
          if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
        }
      }
    }
  };

  // Live ticking
  useEffect(() => {
    if (!state.player) return;
    const id = setInterval(() => {
      setState((prev) => {
        if (!prev.player) return prev;
        const s = structuredClone(prev);
        const events = [];
        const scripted = s.world.scriptAttackAt && !s.world.scriptDone && Date.now() > s.world.scriptAttackAt;
        simulateTick(s, events, { scripted });
        if (scripted) s.world.scriptDone = true;
        // expire revenge
        if (s.world.revenge && s.world.revenge.endsAt < Date.now()) {
          const tn = TERRITORIES.find((t) => t.id === s.world.revenge.tid).name;
          s.world.feed.unshift({ t: Date.now(), text: `Revenge window for ${tn} closed`, col: s.player.college, kind: "info" });
          s.world.revenge = null;
        }
        handleEvents(s, events);
        s.world.lastTick = Date.now();
        return s;
      });
    }, TICK_MS);
    return () => clearInterval(id);
  }, [!!state.player]);

  // "While you were away" — simulate time passed since last visit
  useEffect(() => {
    if (!state.player) return;
    const gap = Date.now() - (state.world.lastTick || Date.now());
    if (gap < 2 * 60 * 1000) return;
    setState((prev) => {
      const s = structuredClone(prev);
      const events = [];
      const ticks = Math.min(60, Math.floor(gap / TICK_MS));
      for (let i = 0; i < ticks; i++) simulateTick(s, events);
      // make sure the comeback story starts: at least one loss after a long break
      if (!events.some((e) => e.type === "lost") && gap > 10 * 60 * 1000) simulateTick(s, events, { scripted: true });
      handleEvents(s, events, true);
      s.away = {
        minutes: Math.round(gap / 60000),
        lost: [...new Set(events.filter((e) => e.type === "lost").map((e) => e.tid))],
        won: [...new Set(events.filter((e) => e.type === "teamCapture").map((e) => e.tid))],
      };
      s.world.lastTick = Date.now();
      return s;
    });
  }, []);

  // Daily reset for missions
  useEffect(() => {
    if (state.player && state.missions?.day !== today()) setState((p) => ({ ...p, missions: freshMissions() }));
  }, [state.player]);

  // ---------- actions ----------
  const join = ({ tag, avatar, college }) => {
    const s = {
      player: {
        tag, avatar, college, xp: 0, coins: 100, streak: 0, lastDay: null, shields: 0,
        titles: [], history: [], best: {}, comebackBoost: false, played: 0, wins: 0, joinedAt: Date.now(),
      },
      world: freshWorld(college),
      missions: freshMissions(),
      squad: null,
      tournaments: [],
      away: null,
    };
    setState(s);
  };

  const award = (s, titleId) => {
    if (!s.player.titles.includes(titleId)) {
      s.player.titles.push(titleId);
      return true;
    }
    return false;
  };

  const bumpMission = (s, id, by) => {
    const m = s.missions?.items.find((x) => x.id === id);
    if (m) m.progress = Math.min(m.goal, m.progress + by);
  };

  const touchStreak = (s) => {
    const p = s.player;
    const t = today();
    if (p.lastDay === t) return null;
    let note = null;
    if (p.lastDay === yesterday()) p.streak += 1;
    else if (p.lastDay && p.shields > 0) {
      p.shields -= 1;
      p.streak += 1;
      note = "Streak shield used — your streak is safe";
    } else p.streak = 1;
    p.lastDay = t;
    if (p.streak > 0 && p.streak % 3 === 0) {
      p.shields = Math.min(3, p.shields + 1);
      note = `${p.streak}-day streak! +1 streak shield`;
    }
    if (p.streak >= 3) award(s, "loyal");
    return note;
  };

  /**
   * Record a finished challenge.
   * Returns a summary used by the results screen.
   */
  const finishChallenge = ({ tid, game, score, target, mode = "war", multiplier = 1, label }) => {
    const prev = stateRef.current;
    const s = structuredClone(prev);
    const p = s.player;
    const me = p.college;
    const result = { score, target, won: score >= target, newTitles: [], captured: false, defended: false, comeback: false };

    const boost = p.comebackBoost ? 1.2 : 1;
    const factor = 1;
    const energy = Math.round(score * factor * multiplier * boost);
    result.energy = energy;
    result.boosted = boost > 1;
    p.comebackBoost = false;

    // Territory battle
    if (tid && s.world.territories[tid]) {
      const terr = s.world.territories[tid];
      const before = terr.owner;
      const rivalTop = Object.entries(terr.energy).filter(([c]) => c !== me).sort((a, b) => b[1] - a[1])[0];
      const wasClose = before === me && rivalTop[1] > terr.energy[me] * 0.9;
      terr.energy[me] += energy;
      const after = ownerOf(terr.energy);
      terr.owner = after;
      const tname = TERRITORIES.find((t) => t.id === tid).name;
      result.before = before;
      result.after = after;
      result.gap = after === me ? 0 : terr.energy[after] - terr.energy[me];

      if (before !== me && after === me) {
        result.captured = true;
        s.world.feed.unshift({ t: Date.now(), text: `${p.tag} captured ${tname} for ${me}!`, col: me, kind: "capture" });
        if (award(s, "conqueror")) result.newTitles.push("conqueror");
        if (s.world.revenge?.tid === tid && s.world.revenge.endsAt > Date.now()) {
          result.comeback = true;
          s.world.revenge = null;
          p.coins += 150;
          p.xp += 150;
          if (award(s, "comeback")) result.newTitles.push("comeback");
          s.world.feed.unshift({ t: Date.now(), text: `REVENGE! ${me} took back ${tname}`, col: me, kind: "capture" });
        }
      } else if (wasClose) {
        result.defended = true;
        if (award(s, "defender")) result.newTitles.push("defender");
        s.world.feed.unshift({ t: Date.now(), text: `${p.tag} defended ${tname} for ${me}`, col: me, kind: "info" });
      } else {
        s.world.feed.unshift({ t: Date.now(), text: `${p.tag} added ${energy} energy to ${tname}`, col: me, kind: "info" });
      }
      s.world.feed = s.world.feed.slice(0, 40);
    }

    // XP, coins, best, history
    let xp = 20 + Math.round(score / 8);
    if (result.won) {
      xp += 30;
      p.wins += 1;
      if (award(s, "first-blood")) result.newTitles.push("first-blood");
    } else {
      // Losing gives comeback fuel: XP + 20% energy boost next run
      xp += 15;
      p.comebackBoost = true;
      result.fuel = true;
    }
    if (result.captured) xp += 60;
    const tierBefore = tierFor(p.xp).name;
    p.xp += xp;
    p.coins += result.won ? 20 : 8;
    result.xp = xp;
    result.tierUp = tierFor(p.xp).name !== tierBefore ? tierFor(p.xp).name : null;

    const best = p.best[game] || 0;
    result.best = best;
    result.newBest = score > best;
    if (score > best) p.best[game] = score;

    p.played += 1;
    p.history.unshift({ t: Date.now(), game, score, won: result.won, label: label || mode, energy });
    p.history = p.history.slice(0, 25);

    bumpMission(s, "play", 1);
    bumpMission(s, "energy", energy);
    result.streakNote = touchStreak(s);

    // first game ever => a rival attack arrives shortly after (Revenge Protocol)
    if (!s.world.scriptAttackAt) s.world.scriptAttackAt = Date.now() + 25000;

    setState(s);
    return result;
  };

  const checkIn = () => {
    const s = structuredClone(stateRef.current);
    const p = s.player;
    if (p.lastCheckIn === today()) return false;
    p.lastCheckIn = today();
    const terr = s.world.territories.streak;
    terr.energy[p.college] += 150 + p.streak * 20;
    terr.owner = ownerOf(terr.energy);
    p.xp += 25;
    p.coins += 15;
    const note = touchStreak(s);
    s.world.feed.unshift({ t: Date.now(), text: `${p.tag} checked in at Streak City`, col: p.college, kind: "info" });
    setState(s);
    notify(note || `Checked in! Day ${p.streak} streak 🔥`, "success");
    sfx.claim();
    return true;
  };

  const claimMission = (id) => {
    const s = structuredClone(stateRef.current);
    const m = s.missions.items.find((x) => x.id === id);
    if (!m || m.claimed || m.progress < m.goal) return;
    m.claimed = true;
    s.player.xp += m.xp;
    s.player.coins += m.coins;
    setState(s);
    sfx.claim();
    notify(`+${m.xp} XP · +${m.coins} coins`, "success");
  };

  const sentDuel = () => {
    setState((prev) => {
      const s = structuredClone(prev);
      bumpMission(s, "duel", 1);
      award(s, "duelist");
      return s;
    });
  };

  const createSquad = (name) => {
    setState((prev) => {
      const s = structuredClone(prev);
      const r = rng(name);
      s.squad = { name, code: code(5), members: freshSquadMembers(r), createdAt: Date.now() };
      award(s, "squad");
      return s;
    });
    notify("Squad created — invite your friends!", "success");
  };

  const joinSquad = (squadCode, name) => {
    setState((prev) => {
      const s = structuredClone(prev);
      const r = rng(squadCode);
      s.squad = { name: name || `Squad ${squadCode}`, code: squadCode, members: freshSquadMembers(r), createdAt: Date.now() };
      return s;
    });
    notify("You joined the squad!", "success");
  };

  const leaveSquad = () => setState((p) => ({ ...p, squad: null }));

  const saveTournament = (t) => {
    setState((prev) => {
      const s = structuredClone(prev);
      const i = s.tournaments.findIndex((x) => x.id === t.id);
      if (i >= 0) s.tournaments[i] = t;
      else s.tournaments.unshift(t);
      if (t.champion?.isYou) award(s, "champion");
      return s;
    });
  };

  const dismissAway = () => setState((p) => ({ ...p, away: null }));

  const triggerAttack = () => {
    setState((prev) => {
      const s = structuredClone(prev);
      const events = [];
      simulateTick(s, events, { scripted: true });
      s.world.revenge = null;
      handleEvents(s, events);
      return s;
    });
  };

  const reset = () => {
    localStorage.removeItem(KEY);
    setState({ player: null });
  };

  const value = {
    ...state,
    toast,
    notify,
    join,
    finishChallenge,
    checkIn,
    claimMission,
    sentDuel,
    createSquad,
    joinSquad,
    leaveSquad,
    saveTournament,
    dismissAway,
    triggerAttack,
    reset,
    college: state.player ? COLLEGES[state.player.college] : null,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useGame = () => useContext(Ctx);
