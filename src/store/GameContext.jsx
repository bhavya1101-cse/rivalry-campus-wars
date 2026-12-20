import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { COLLEGE_IDS, COLLEGES, TERRITORIES, BOT_NAMES, AVATARS, tierFor, potMath, START_PTS, AD_REWARD, DAILY_REWARDS, levelBoost, MAX_LEVEL, LEVELS, TUTORIALS, DAILY_RUN, DAILY_RUN_PTS, DAILY_RUN_BONUS } from "../data/world.js";
import { rng, code, today, pick } from "../lib/utils.js";
import { sfx } from "../lib/sound.js";
import { socket, ask, playerId } from "../lib/socket.js";

const KEY = "rivalry-save-v2"; // v2: 12 colleges + points economy (old saves start fresh)
const TICK_MS = 5000;
const REVENGE_MS = 10 * 60 * 1000;
const DODGE_COOLDOWN_MS = 45 * 1000;
const Ctx = createContext(null);

const ownerOf = (energy) => Object.entries(energy).sort((a, b) => b[1] - a[1])[0][0];
const yesterday = () => new Date(Date.now() - 86400000).toISOString().slice(0, 10);
const tName = (id) => TERRITORIES.find((t) => t.id === id)?.name || id;

function freshMissions() {
  return {
    day: today(),
    items: [
      { id: "play", label: "Play 3 battles", goal: 3, progress: 0, xp: 60, pts: 200, claimed: false },
      { id: "energy", label: "Earn 600 energy for your college", goal: 600, progress: 0, xp: 80, pts: 300, claimed: false },
      { id: "duel", label: "Challenge a friend to a duel", goal: 1, progress: 0, xp: 50, pts: 250, claimed: false },
    ],
  };
}

function freshWorld(college) {
  const r = rng(college + Date.now());
  const rivals = COLLEGE_IDS.filter((c) => c !== college);
  const order = [...rivals].sort(() => r() - 0.5);
  const territories = {};
  TERRITORIES.forEach((t, i) => {
    const owner = i === 0 || i === 4 ? college : order[i % order.length];
    const energy = {};
    COLLEGE_IDS.forEach((c) => (energy[c] = Math.round(150 + r() * 450)));
    energy[owner] = Math.round(1100 + r() * 300);
    if (owner !== college) energy[college] = Math.round(500 + r() * 350);
    const rival = order[(i + 3) % order.length] === owner ? order[(i + 4) % order.length] : order[(i + 3) % order.length];
    energy[rival] = energy[owner] - Math.round(80 + r() * 220);
    territories[t.id] = { energy, owner };
  });
  return {
    territories,
    feed: [{ t: Date.now(), text: "The Campus Wars have begun across Hyderabad", col: college, kind: "info" }],
    revenge: null,
    dodged: {},
    revengeAsks: 0,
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
    const s = JSON.parse(localStorage.getItem(KEY));
    if (!s || !(s.player === null || s.player?.pts !== undefined)) return null;
    // Migrate older saves: add territories that were added after the save was made
    if (s.player && s.world?.territories) {
      TERRITORIES.forEach((t) => {
        if (!s.world.territories[t.id]) {
          const energy = {};
          COLLEGE_IDS.forEach((c) => (energy[c] = Math.round(300 + Math.random() * 500)));
          energy[s.player.college] = Math.round(400 + Math.random() * 300);
          const owner = Object.entries(energy).sort((x, y) => y[1] - x[1])[0][0];
          s.world.territories[t.id] = { energy, owner };
        }
        COLLEGE_IDS.forEach((c) => {
          if (s.world.territories[t.id].energy[c] === undefined) s.world.territories[t.id].energy[c] = 200;
        });
      });
      s.world.dodged = s.world.dodged || {};
      s.player.levels = s.player.levels || {};
      s.player.tutorials = s.player.tutorials || [];
      s.player.dailyRun = s.player.dailyRun || { date: null, done: {} };
      s.player.daily = s.player.daily || { next: 0, last: null };
      s.player.fairplay = s.player.fairplay || { score: 100, flags: [] };
    }
    return s;
  } catch {
    return null;
  }
}

// ---------- world simulation ----------
function simulateTick(state, events, { scripted = false } = {}) {
  const w = state.world;
  const me = state.player.college;
  const r = Math.random;
  const contenders = (terr) => Object.entries(terr.energy).sort((a, b) => b[1] - a[1]);

  let attacker, tid, amount;
  if (scripted) {
    const mine = TERRITORIES.filter((t) => w.territories[t.id].owner === me && t.id !== "streak");
    if (!mine.length) return;
    tid = pick(mine).id;
    const terr = w.territories[tid];
    attacker = contenders(terr).filter(([c]) => c !== me)[0][0];
    amount = terr.energy[me] - terr.energy[attacker] + 60 + Math.round(r() * 80);
  } else {
    const targets = TERRITORIES.filter((t) => t.id !== "streak");
    const mine = targets.filter((t) => w.territories[t.id].owner === me);
    tid = mine.length && r() < 0.4 ? pick(mine).id : pick(targets).id;
    const top = contenders(w.territories[tid]).slice(0, 4).map(([c]) => c);
    attacker = r() < 0.8 ? pick(top) : pick(COLLEGE_IDS);
    amount = Math.round(20 + r() * (attacker === me ? 70 : 90));
  }

  const terr = w.territories[tid];
  const before = terr.owner;
  terr.energy[attacker] += amount;
  const after = ownerOf(terr.energy);

  if (after !== before) {
    terr.owner = after;
    w.feed.unshift({ t: Date.now(), text: `${after} captured ${tName(tid)} from ${before}`, col: after, kind: "capture" });
    if (before === me) events.push({ type: "lost", tid, from: after });
    if (after === me) events.push({ type: "teamCapture", tid });
  } else if (r() < 0.35) {
    w.feed.unshift({
      t: Date.now(),
      text: attacker === before ? `${attacker} reinforced ${tName(tid)}` : `${attacker} is attacking ${tName(tid)}`,
      col: attacker,
      kind: attacker === before ? "info" : "attack",
    });
  }
  w.feed = w.feed.slice(0, 40);

}

export function GameProvider({ children }) {
  const [state, setState] = useState(() => load() || { player: null });
  const [island, setIsland] = useState(null);
  const [modal, setModal] = useState(null);
  const [online, setOnline] = useState(0);
  const [connected, setConnected] = useState(socket.connected);
  const stateRef = useRef(state);
  stateRef.current = state;
  const islandTimer = useRef(null);

  /** Dynamic Island alert. kind: info | success | reward | capture | revenge | cheat */
  const flash = useCallback((title, { kind = "info", sub = "", ms = 3200 } = {}) => {
    clearTimeout(islandTimer.current);
    setIsland({ title, sub, kind, id: Date.now() });
    islandTimer.current = setTimeout(() => setIsland(null), ms);
  }, []);
  const notify = useCallback((msg, kind = "success") => flash(msg, { kind }), [flash]);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  // ---------- real-time server: presence + real squads ----------
  const me = () => {
    const p = stateRef.current.player;
    return p ? { id: playerId(), tag: p.tag, avatar: p.avatar, college: p.college } : null;
  };
  useEffect(() => {
    const hello = () => {
      setConnected(true);
      const player = me();
      if (!player) return;
      const sq = stateRef.current.squad;
      socket.emit("hello", { player, squadCode: sq?.code });
      if (sq?.code) socket.emit("squad:join", { code: sq.code, player, restore: sq }, () => {});
    };
    const onSquad = (view) => setState((prev) => (prev.squad && prev.squad.code === view.code ? { ...prev, squad: view } : prev));
    const onRally = ({ from, text }) => {
      sfx.alarm();
      flash(`${from} is rallying the squad`, { kind: "revenge", sub: text, ms: 5000 });
    };
    const onPresence = ({ online }) => setOnline(online);
    const onDown = () => setConnected(false);
    socket.on("connect", hello);
    socket.on("disconnect", onDown);
    socket.on("squad:state", onSquad);
    socket.on("squad:rally", onRally);
    socket.on("presence", onPresence);
    if (socket.connected) hello();
    return () => {
      socket.off("connect", hello);
      socket.off("disconnect", onDown);
      socket.off("squad:state", onSquad);
      socket.off("squad:rally", onRally);
      socket.off("presence", onPresence);
    };
  }, [state.player?.tag]);

  const handleEvents = (s, events, silent = false) => {
    for (const e of events) {
      if (e.type === "lost" && (!s.world.revenge || s.world.revenge.endsAt < Date.now())) {
        s.world.revenge = { tid: e.tid, from: e.from, endsAt: Date.now() + REVENGE_MS };
        if (!silent) {
          sfx.alarm();
          if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
          setTimeout(() => flash(`${e.from} took ${tName(e.tid)}`, { kind: "revenge", sub: "Revenge Protocol activated", ms: 5000 }), 0);
        }
      }
      if (e.type === "teamCapture" && !silent) {
        setTimeout(() => flash(`${s.player.college} captured ${tName(e.tid)}`, { kind: "capture" }), 0);
      }
    }
  };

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
        if (s.world.revenge && s.world.revenge.endsAt < Date.now()) {
          s.world.feed.unshift({ t: Date.now(), text: `Revenge window for ${tName(s.world.revenge.tid)} closed`, col: s.player.college, kind: "info" });
          s.world.revenge = null;
        }
        handleEvents(s, events);
        s.world.lastTick = Date.now();
        return s;
      });
    }, TICK_MS);
    return () => clearInterval(id);
  }, [!!state.player]);

  useEffect(() => {
    if (!state.player) return;
    const gap = Date.now() - (state.world.lastTick || Date.now());
    if (gap < 2 * 60 * 1000) return;
    setState((prev) => {
      const s = structuredClone(prev);
      const events = [];
      const ticks = Math.min(60, Math.floor(gap / TICK_MS));
      for (let i = 0; i < ticks; i++) simulateTick(s, events);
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

  useEffect(() => {
    if (state.player && state.missions?.day !== today()) setState((p) => ({ ...p, missions: freshMissions() }));
  }, [state.player]);

  // ---------- helpers ----------
  const award = (s, id) => {
    if (s.player.titles.includes(id)) return false;
    s.player.titles.push(id);
    return true;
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
    if (p.streak % 3 === 0) {
      p.shields = Math.min(3, p.shields + 1);
      note = `${p.streak}-day streak! +1 streak shield`;
    }
    if (p.streak >= 3) award(s, "loyal");
    return note;
  };
  const update = (fn) => {
    const s = structuredClone(stateRef.current);
    const out = fn(s);
    stateRef.current = s;
    setState(s);
    return out;
  };

  // ---------- actions ----------
  const join = ({ tag, avatar, college }) => {
    setState({
      player: {
        tag, avatar, college, xp: 0, pts: START_PTS, streak: 0, lastDay: null, shields: 0,
        titles: [], history: [], best: {}, comebackBoost: false, played: 0, wins: 0, revengeWins: 0,
        daily: { next: 0, last: null }, fairplay: { score: 100, flags: [] }, joinedAt: Date.now(),
        levels: {}, tutorials: [], dailyRun: { date: null, done: {} }, runStreak: 0, lastRun: null,
      },
      world: freshWorld(college),
      missions: freshMissions(),
      squad: null,
      tournaments: [],
      away: null,
    });
  };

  const canStake = (amount) => {
    if ((stateRef.current.player?.pts || 0) >= amount) return true;
    setModal({ type: "broke", need: amount });
    return false;
  };

  /** Record a finished battle and settle the match pot. */
  const finishChallenge = ({ tid, game, score, target, mode = "war", multiplier = 1, label, pot = 0, revenge = false, level = 1 }) =>
    update((s) => {
      const p = s.player;
      const me = p.college;
      const result = { score, target, won: score >= target, newTitles: [], captured: false, defended: false, comeback: false };

      const boost = p.comebackBoost ? 1.2 : 1;
      const energy = Math.round(score * multiplier * boost * levelBoost(level));
      result.energy = energy;
      result.boosted = boost > 1;
      p.comebackBoost = false;

      if (pot) {
        const { stake, bonus, payout } = potMath(pot, revenge);
        result.pot = { pot, stake, bonus, payout, revenge, net: result.won ? payout - stake : -stake };
        p.pts = Math.max(0, p.pts + result.pot.net);
      }

      if (tid && s.world.territories[tid]) {
        const terr = s.world.territories[tid];
        const before = terr.owner;
        const rivalTop = Object.entries(terr.energy).filter(([c]) => c !== me).sort((a, b) => b[1] - a[1])[0];
        const wasClose = before === me && rivalTop[1] > terr.energy[me] * 0.9;
        terr.energy[me] += energy;
        const after = ownerOf(terr.energy);
        terr.owner = after;
        result.before = before;
        result.after = after;
        result.gap = after === me ? 0 : terr.energy[after] - terr.energy[me];

        if (before !== me && after === me) {
          result.captured = true;
          s.world.feed.unshift({ t: Date.now(), text: `${p.tag} captured ${tName(tid)} for ${me}!`, col: me, kind: "capture" });
          if (award(s, "conqueror")) result.newTitles.push("conqueror");
          if (s.world.revenge?.tid === tid && s.world.revenge.endsAt > Date.now()) {
            result.comeback = true;
            s.world.revenge = null;
            p.xp += 150;
            p.revengeWins += 1;
            if (award(s, "comeback")) result.newTitles.push("comeback");
            s.world.feed.unshift({ t: Date.now(), text: `REVENGE! ${me} took back ${tName(tid)}`, col: me, kind: "capture" });
          }
        } else if (wasClose) {
          result.defended = true;
          if (award(s, "defender")) result.newTitles.push("defender");
          s.world.feed.unshift({ t: Date.now(), text: `${p.tag} defended ${tName(tid)} for ${me}`, col: me, kind: "info" });
        } else {
          s.world.feed.unshift({ t: Date.now(), text: `${p.tag} added ${energy} energy to ${tName(tid)}`, col: me, kind: "info" });
        }
        s.world.feed = s.world.feed.slice(0, 40);
      }

      // Territory levels: winning at your highest level unlocks the next one
      if (result.won && tid && mode !== "practice") {
        p.levels = p.levels || {};
        const cur = p.levels[tid] || 1;
        if (level >= cur && cur < MAX_LEVEL) {
          p.levels[tid] = cur + 1;
          result.levelUp = LEVELS[cur].name;
        }
      }
      let xp = Math.round((20 + Math.round(score / 8)) * (1 + (level - 1) * 0.2));
      if (result.won) {
        xp += 30;
        p.wins += 1;
        if (award(s, "first-blood")) result.newTitles.push("first-blood");
      } else {
        xp += 15;
        p.comebackBoost = true;
        result.fuel = true;
      }
      if (result.captured) xp += 60;
      const tierBefore = tierFor(p.xp).name;
      p.xp += xp;
      result.xp = xp;
      result.tierUp = tierFor(p.xp).name !== tierBefore ? tierFor(p.xp).name : null;

      const best = p.best[game] || 0;
      result.best = best;
      result.newBest = score > best;
      if (score > best) p.best[game] = score;

      p.played += 1;
      p.history.unshift({ t: Date.now(), game, score, won: result.won, label: label || mode, energy, net: result.pot?.net });
      p.history = p.history.slice(0, 25);

      bumpMission(s, "play", 1);
      bumpMission(s, "energy", energy);
      result.streakNote = touchStreak(s);
      if (!s.world.scriptAttackAt) s.world.scriptAttackAt = Date.now() + 25000;
      if (s.squad?.code && energy > 0) socket.emit("squad:energy", { code: s.squad.code, amount: energy });
      return result;
    });

  /** FairPlay Sentinel: invalidate the match, forfeit the stake, log a flag. */
  const flagCheat = (reason, stake = 0) => {
    update((s) => {
      const fp = s.player.fairplay;
      fp.score = Math.max(0, fp.score - 7);
      fp.flags.unshift({ t: Date.now(), reason });
      fp.flags = fp.flags.slice(0, 10);
      s.player.pts = Math.max(0, s.player.pts - stake);
    });
    sfx.siren();
    if (navigator.vibrate) navigator.vibrate([200, 80, 200]);
    flash("FairPlay Sentinel", { kind: "cheat", sub: reason, ms: 4200 });
  };

  /** Revenge needs the rival's consent. The first request is always accepted (demo-friendly). */
  const requestRevenge = () =>
    update((s) => {
      const rv = s.world.revenge;
      if (!rv || rv.endsAt < Date.now()) return { accepted: false, expired: true };
      const until = s.world.dodged[rv.from] || 0;
      if (until > Date.now()) return { accepted: false, cooldown: until - Date.now(), rival: rv.from };
      s.world.revengeAsks += 1;
      const accepted = s.world.revengeAsks === 1 || Math.random() > 0.3;
      if (!accepted) {
        s.world.dodged[rv.from] = Date.now() + DODGE_COOLDOWN_MS;
        s.world.feed.unshift({ t: Date.now(), text: `${rv.from} dodged ${s.player.college}'s revenge challenge`, col: rv.from, kind: "attack" });
      }
      return { accepted, rival: rv.from, cooldown: accepted ? 0 : DODGE_COOLDOWN_MS };
    });

  const checkIn = () => {
    if (stateRef.current.player.lastCheckIn === today()) return false;
    const note = update((d) => {
      const p = d.player;
      p.lastCheckIn = today();
      const terr = d.world.territories.streak;
      terr.energy[p.college] += 150 + p.streak * 20;
      terr.owner = ownerOf(terr.energy);
      p.xp += 25;
      d.world.feed.unshift({ t: Date.now(), text: `${p.tag} checked in at Streak City`, col: p.college, kind: "info" });
      return touchStreak(d);
    });
    sfx.claim();
    flash(note || "Checked in at Streak City 🔥", { kind: "reward" });
    return true;
  };

  /** 7-day login rewards. Loss-safe: a missed day pauses the ladder instead of resetting it. */
  const claimDaily = () => {
    const p = stateRef.current.player;
    if (p.daily.last === today()) return;
    const day = p.daily.next;
    const amount = DAILY_REWARDS[day];
    update((s) => {
      s.player.pts += amount;
      s.player.daily = { next: (day + 1) % 7, last: today() };
      touchStreak(s);
    });
    sfx.claim();
    flash(`+${amount.toLocaleString("en-IN")} PTS`, { kind: "reward", sub: `Day ${day + 1} reward claimed` });
  };

  /** Finishing a practice round marks that territory's tutorial as done. All 8 = 300 PTS. */
  const practiceDone = (tid) => {
    const p = stateRef.current.player;
    if ((p.tutorials || []).includes(tid)) return;
    const all = update((s) => {
      s.player.tutorials = [...(s.player.tutorials || []), tid];
      s.player.xp += 15;
      const done = Object.keys(TUTORIALS).every((t) => s.player.tutorials.includes(t));
      if (done) s.player.pts += 300;
      return done;
    });
    if (all) {
      sfx.claim();
      flash("All tutorials complete!", { kind: "reward", sub: "+300 PTS" });
    } else flash("Tutorial complete", { kind: "success", sub: `${TUTORIALS[tid].title.split(" · ")[0]} ✓ · +15 XP` });
  };

  /** Daily Run: same 5 rounds for everyone today. +100 PTS each, +500 for all 5. */
  const dailyRunDone = (game, score, cityAvg) => {
    const today_ = today();
    const out = update((s) => {
      const p = s.player;
      if (!p.dailyRun || p.dailyRun.date !== today_) p.dailyRun = { date: today_, done: {} };
      const first = p.dailyRun.done[game] === undefined;
      p.dailyRun.done[game] = Math.max(score, p.dailyRun.done[game] || 0);
      if (!first) return { first };
      p.pts += DAILY_RUN_PTS;
      p.xp += 20;
      const complete = DAILY_RUN.every((g) => p.dailyRun.done[g] !== undefined);
      if (complete) {
        p.pts += DAILY_RUN_BONUS;
        p.runStreak = p.lastRun === yesterday() ? (p.runStreak || 0) + 1 : 1;
        p.lastRun = today_;
      }
      touchStreak(s);
      return { first, complete, beat: score >= cityAvg };
    });
    if (out.complete) {
      sfx.claim();
      flash("Daily Run complete!", { kind: "reward", sub: `+${DAILY_RUN_BONUS} PTS bonus · come back tomorrow` });
    }
    return out;
  };

  const watchAd = () => setModal({ type: "ad" });
  const finishAd = () => {
    update((s) => {
      s.player.pts += AD_REWARD;
    });
    setModal(null);
    sfx.coin();
    flash(`+${AD_REWARD} PTS`, { kind: "reward", sub: "Sponsor reward" });
  };

  const claimMission = (id) => {
    const m = stateRef.current.missions.items.find((x) => x.id === id);
    if (!m || m.claimed || m.progress < m.goal) return;
    update((s) => {
      const mm = s.missions.items.find((x) => x.id === id);
      mm.claimed = true;
      s.player.xp += mm.xp;
      s.player.pts += mm.pts;
    });
    sfx.claim();
    flash(`+${m.pts} PTS · +${m.xp} XP`, { kind: "reward", sub: "Mission complete" });
  };

  const sentDuel = () =>
    update((s) => {
      bumpMission(s, "duel", 1);
      award(s, "duelist");
    });

  // Real squads live on the server; we keep a copy locally to restore after a server restart.
  const createSquad = async (name) => {
    const res = await ask("squad:create", { name, player: me() });
    if (!res?.ok) return flash(res?.error || "Couldn't create squad", { kind: "cheat" });
    update((s) => {
      s.squad = res.squad;
      award(s, "squad");
    });
    notify("Squad created — share the invite link!");
  };
  const joinSquad = async (squadCode) => {
    const res = await ask("squad:join", { code: squadCode, player: me() });
    if (!res?.ok) return flash(res?.error || "Couldn't join squad", { kind: "cheat" });
    update((s) => (s.squad = res.squad));
    notify(`You joined ${res.squad.name}!`);
  };
  const leaveSquad = () => {
    const code = stateRef.current.squad?.code;
    if (code) socket.emit("squad:leave", { code });
    update((s) => (s.squad = null));
  };
  const rallySquad = (text) => {
    const code = stateRef.current.squad?.code;
    if (code) socket.emit("squad:rally", { code, text });
  };

  const saveTournament = (t, ptsDelta = 0) =>
    update((s) => {
      const i = s.tournaments.findIndex((x) => x.id === t.id);
      if (i >= 0) s.tournaments[i] = t;
      else s.tournaments.unshift(t);
      if (t.champion?.isYou) award(s, "champion");
      s.player.pts = Math.max(0, s.player.pts + ptsDelta);
    });

  const dismissAway = () => update((s) => (s.away = null));

  const triggerAttack = () =>
    update((s) => {
      const events = [];
      simulateTick(s, events, { scripted: true });
      s.world.revenge = null;
      s.world.dodged = {};
      handleEvents(s, events);
    });

  const drainPoints = () => {
    update((s) => (s.player.pts = 0));
    flash("Balance drained to 0 PTS", { kind: "info", sub: "Demo: try the recovery flow" });
  };

  const reset = () => {
    localStorage.removeItem(KEY);
    setState({ player: null });
  };

  const value = {
    ...state,
    island, flash, notify, modal, setModal, online, connected, me, rallySquad,
    join, canStake, finishChallenge, practiceDone, dailyRunDone, flagCheat, requestRevenge, checkIn, claimDaily, watchAd, finishAd,
    claimMission, sentDuel, createSquad, joinSquad, leaveSquad, saveTournament, dismissAway,
    triggerAttack, drainPoints, reset,
    college: state.player ? COLLEGES[state.player.college] : null,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useGame = () => useContext(Ctx);
