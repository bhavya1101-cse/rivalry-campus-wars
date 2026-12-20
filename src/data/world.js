// Colleges are factions. All standings, players and squads are simulated demo data.
export const COLLEGES = {
  BVRIT: { id: "BVRIT", name: "BVRIT", full: "BVRIT Narsapur", color: "#22d3ee" },
  VNR: { id: "VNR", name: "VNR", full: "VNR VJIET", color: "#ec4899" },
  CBIT: { id: "CBIT", name: "CBIT", full: "Chaitanya Bharathi Institute of Technology", color: "#84cc16" },
  GRIET: { id: "GRIET", name: "GRIET", full: "Gokaraju Rangaraju Institute of Engg & Tech", color: "#facc15" },
  JNTUH: { id: "JNTUH", name: "JNTUH", full: "JNTUH College of Engineering", color: "#3b82f6" },
  VCE: { id: "VCE", name: "VCE", full: "Vasavi College of Engineering", color: "#ef4444" },
  MGIT: { id: "MGIT", name: "MGIT", full: "Mahatma Gandhi Institute of Technology", color: "#a855f7" },
  CVR: { id: "CVR", name: "CVR", full: "CVR College of Engineering", color: "#14b8a6" },
  KMIT: { id: "KMIT", name: "KMIT", full: "Keshav Memorial Institute of Technology", color: "#f97316" },
  SNIST: { id: "SNIST", name: "SNIST", full: "Sreenidhi Institute of Science & Technology", color: "#e2e8f0" },
  MREC: { id: "MREC", name: "MREC", full: "Malla Reddy Engineering College", color: "#b45309" },
  CMR: { id: "CMR", name: "CMR", full: "CMR College of Engineering & Technology", color: "#f0abfc" },
};
export const COLLEGE_IDS = Object.keys(COLLEGES);

export const GAMES = {
  reaction: { id: "reaction", name: "Reflex Rush", verb: "Hit the green, dodge the bombs", seconds: 18, ghostMs: 18000 },
  memory: { id: "memory", name: "Pattern Lock", verb: "Repeat the glowing sequence", seconds: null, ghostMs: 35000 },
  logic: { id: "logic", name: "Quick Calc", verb: "Pick the bigger side, fast", seconds: 30, ghostMs: 30000 },
  chaos: { id: "chaos", name: "Campus Troll Test", verb: "3 chaotic 5-second rounds", seconds: 15, ghostMs: 16500 },
  color: { id: "color", name: "Color Trap", verb: "Tap the INK colour, not the word", seconds: 25, ghostMs: 25000 },
  grid: { id: "grid", name: "Number Hunt", verb: "Tap 1, 2, 3… in order, fast", seconds: 30, ghostMs: 30000 },
  vault: { id: "vault", name: "Blind Defuse", verb: "Cut the wire at exactly 3.00s — the timer hides", seconds: null, ghostMs: 14000 },
};

// The campus war map. x/y are hex-grid positions.
export const TERRITORIES = [
  { id: "speed", name: "Speed Zone", game: "reaction", x: 0, y: 0, tagline: "Reflexes win wars" },
  { id: "brain", name: "Brain Fortress", game: "memory", x: 1, y: 0, tagline: "Only sharp minds hold it" },
  { id: "vault", name: "Bomb Vault", game: "vault", x: 2, y: 0, tagline: "Count in your head. Cut at 3.00" },
  { id: "arena", name: "The Colosseum", game: "reaction", x: 0.5, y: 1, tagline: "Reflex Rush, but harder", levelOffset: 1 },
  { id: "mystery", name: "Mystery Island", game: "random", x: 1.5, y: 1, tagline: "Random game · 2× energy", bonus: 2 },
  { id: "chaos", name: "Chaos District", game: "chaos", x: 2.5, y: 1, tagline: "Survive campus chaos" },
  { id: "library", name: "Old Library", game: "logic", x: 1, y: 2, tagline: "Numbers never lie" },
  { id: "streak", name: "Streak City", game: "streak", x: 2, y: 2, tagline: "Show up daily to hold it" },
  { id: "neon", name: "Neon Hall", game: "color", x: 3, y: 0, tagline: "Your eyes will lie to you" },
  { id: "maze", name: "Hostel Maze", game: "grid", x: 0, y: 2, tagline: "Find the numbers before lights-out" },
];

export const AVATARS = ["🦊", "🐺", "🦅", "🐯", "🐉", "🦁", "🐼", "🦈", "👾", "🤖", "🥷", "🧙"];

export const TIERS = [
  { name: "Bronze", min: 0, color: "#d97706" },
  { name: "Silver", min: 300, color: "#cbd5e1" },
  { name: "Gold", min: 800, color: "#facc15" },
  { name: "Platinum", min: 1600, color: "#67e8f9" },
  { name: "Diamond", min: 3000, color: "#a78bfa" },
];

export const TITLES = [
  { id: "first-blood", name: "First Blood", hint: "Win your first battle" },
  { id: "conqueror", name: "Conqueror", hint: "Capture a territory for your college" },
  { id: "defender", name: "Territory Defender", hint: "Defend a territory under attack" },
  { id: "comeback", name: "Comeback King", hint: "Win a Revenge Battle" },
  { id: "duelist", name: "Duelist", hint: "Send a duel challenge" },
  { id: "squad", name: "Squad Leader", hint: "Create a squad" },
  { id: "champion", name: "Champion", hint: "Win a tournament" },
  { id: "loyal", name: "Loyal Warrior", hint: "Reach a 3-day streak" },
];

export const BOT_NAMES = [
  "NeonNinja", "ByteBandit", "PixelPirate", "Shadow_77", "QuickSilver", "CodeKraken", "Blaze", "Viper",
  "Nova", "Ghost", "Rogue", "Titan", "Echo", "Phantom", "Zephyr", "Raptor", "Orbit", "Frost", "Ember", "Comet",
  "Pulse", "Rift", "Vortex", "Glitch", "Nitro", "Sable", "Onyx", "Kairo",
];
export const BRANCHES = ["CSE", "IT", "ECE", "EEE", "AIML", "DS", "MECH", "CIVIL"];

// ---- Points economy ----
export const POTS = [1000, 2000, 5000, 10000];
export const START_PTS = 3000;
export const AD_REWARD = 250;
export const DAILY_REWARDS = [100, 150, 250, 400, 600, 800, 1500]; // Day 1 → Day 7

// Normal: each side stakes 50%, winner takes the full pot.
// Revenge: each side stakes 25%, plus a 2× bonus (stake × 2) → winner still takes the full pot at half the risk.
export function potMath(pot, revenge = false) {
  const stake = revenge ? pot * 0.25 : pot * 0.5;
  const bonus = revenge ? stake * 2 : 0;
  const payout = stake * 2 + bonus; // always equals pot
  return { stake, bonus, payout };
}

export const tierFor = (xp) => [...TIERS].reverse().find((t) => xp >= t.min) || TIERS[0];
export const levelFor = (xp) => Math.floor(xp / 150) + 1;

// ---- Territory levels (each territory has 5) ----
export const LEVELS = [
  { n: 1, name: "Recruit", color: "#a8a29e" },
  { n: 2, name: "Cadet", color: "#86efac" },
  { n: 3, name: "Warrior", color: "#7dd3fc" },
  { n: 4, name: "Elite", color: "#c4b5fd" },
  { n: 5, name: "Legend", color: "#fcd34d" },
];
export const MAX_LEVEL = 5;
// Higher levels: harder game, tougher rival, more energy and XP
export const levelBoost = (lvl) => 1 + (lvl - 1) * 0.25;
export const rivalScale = (lvl) => 1 + (lvl - 1) * 0.15;

// ---- Tutorials: one per territory (text + picture in /public/tutorials) ----
export const TUTORIALS = {
  speed: { game: "reaction", img: "/tutorials/speed.svg", title: "Speed Zone · Reflex Rush",
    goal: "Score more than the rival in 18 seconds.",
    steps: ["Tap glowing green circles before they shrink away (+10).", "Gold circles are worth +50.", "Never tap a red 💣 bomb (−40 and your combo breaks).", "5 hits in a row = 2X points, 10 in a row = 3X."],
    tip: "Don't chase every target — protect your combo." },
  brain: { game: "memory", img: "/tutorials/brain.svg", title: "Brain Fortress · Pattern Lock",
    goal: "Survive as many rounds as you can.",
    steps: ["Watch the tiles light up in order.", "Tap them back in the same order.", "Each round adds one more step.", "One wrong tap ends the game."],
    tip: "Say the positions in your head: 'top-left, middle, bottom-right'." },
  vault: { game: "vault", img: "/tutorials/vault.svg", title: "Bomb Vault · Blind Defuse",
    goal: "Cut 3 wires as close to 3.00 seconds as possible.",
    steps: ["The timer starts at 0.00 and counts up.", "At 1.20s it glitches to ?.?? — now you're blind.", "Count in your head and tap CUT at exactly 3.00s.", "Closer = more points (up to 100 per wire)."],
    tip: "Count 'one-Mississippi, two-Mississippi…' from the moment it starts." },
  arena: { game: "reaction", img: "/tutorials/arena.svg", title: "The Colosseum · Reflex Rush+",
    goal: "Same as Speed Zone, but it starts one level harder.",
    steps: ["Targets vanish faster and bombs appear more often.", "Hit green, dodge red, chain combos.", "Win here to prove you're a Legend."],
    tip: "Warm up in Speed Zone first." },
  mystery: { game: "random", img: "/tutorials/mystery.svg", title: "Mystery Island · Random game",
    goal: "You get a surprise game — and 2× energy for your college.",
    steps: ["Tap Attack to spin a random game.", "Read its one-line rule on the start screen.", "Every point counts double for the territory."],
    tip: "Great for quick captures — the 2× adds up fast." },
  chaos: { game: "chaos", img: "/tutorials/chaos.svg", title: "Chaos District · Campus Troll Test",
    goal: "Survive 3 funny 5-second rounds.",
    steps: ["Attendance Panic: tap PRESENT! fast to keep attendance above 75%.", "Fake Ad Sniper: close the ad — only the small grey ✕ is real.", "Reverse Psychology: do NOT click the big red button. Just wait."],
    tip: "Round 3 is about self-control, not speed." },
  library: { game: "logic", img: "/tutorials/library.svg", title: "Old Library · Quick Calc",
    goal: "Answer as many as you can in 30 seconds.",
    steps: ["Two sums appear side by side.", "Tap the side with the BIGGER answer (or use ← →).", "Right = +10 plus a streak bonus, wrong = −5."],
    tip: "Estimate — you don't need the exact answer." },
  neon: { game: "color", img: "/tutorials/neon.svg", title: "Neon Hall · Color Trap",
    goal: "Score as much as you can in 25 seconds.",
    steps: ["A colour word appears, e.g. BLUE written in red ink.", "Tap the colour of the INK (red), not the word.", "Right = +10 plus streak bonus, wrong = −10."],
    tip: "Look at the colour, ignore the letters." },
  maze: { game: "grid", img: "/tutorials/maze.svg", title: "Hostel Maze · Number Hunt",
    goal: "Clear as many grids as you can in 30 seconds.",
    steps: ["Numbers 1–16 are scrambled on a grid.", "Tap them in order: 1, 2, 3…", "Clear the grid for a +40 bonus and a fresh one."],
    tip: "Find the next number while tapping the current one." },
  streak: { game: "streak", img: "/tutorials/streak.svg", title: "Streak City · Daily check-in",
    goal: "Show up every day to hold it for your college.",
    steps: ["Tap Check in once a day — no game needed.", "Your streak adds extra energy each day.", "Every 3-day streak earns a shield that saves you if you miss a day."],
    tip: "Check in first thing every morning." },
};

// ---- Daily Run: the same 5 rounds for everyone, new every midnight ----
export const DAILY_RUN = ["reaction", "color", "vault", "grid", "chaos"];
export const DAILY_RUN_PTS = 100;
export const DAILY_RUN_BONUS = 500;
