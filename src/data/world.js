// Colleges are factions. All standings, players and squads are simulated demo data.
export const COLLEGES = {
  BVRIT: { id: "BVRIT", name: "BVRIT", full: "BVRIT Narsapur", color: "#22d3ee" },
  VNR: { id: "VNR", name: "VNR", full: "VNR VJIET", color: "#f472b6" },
  CBIT: { id: "CBIT", name: "CBIT", full: "Chaitanya Bharathi Institute of Technology", color: "#a3e635" },
  GRIET: { id: "GRIET", name: "GRIET", full: "Gokaraju Rangaraju Institute of Engg & Tech", color: "#facc15" },
  JNTUH: { id: "JNTUH", name: "JNTUH", full: "JNTUH College of Engineering", color: "#60a5fa" },
  VCE: { id: "VCE", name: "VCE", full: "Vasavi College of Engineering", color: "#f87171" },
  MGIT: { id: "MGIT", name: "MGIT", full: "Mahatma Gandhi Institute of Technology", color: "#a78bfa" },
  CVR: { id: "CVR", name: "CVR", full: "CVR College of Engineering", color: "#2dd4bf" },
  KMIT: { id: "KMIT", name: "KMIT", full: "Keshav Memorial Institute of Technology", color: "#fb7185" },
  SNIST: { id: "SNIST", name: "SNIST", full: "Sreenidhi Institute of Science & Technology", color: "#c084fc" },
  MREC: { id: "MREC", name: "MREC", full: "Malla Reddy Engineering College", color: "#34d399" },
  CMR: { id: "CMR", name: "CMR", full: "CMR College of Engineering & Technology", color: "#fb923c" },
};
export const COLLEGE_IDS = Object.keys(COLLEGES);

export const GAMES = {
  reaction: { id: "reaction", name: "Reflex Rush", verb: "Hit the green, dodge the bombs", seconds: 18, ghostMs: 18000 },
  memory: { id: "memory", name: "Pattern Lock", verb: "Repeat the glowing sequence", seconds: null, ghostMs: 35000 },
  logic: { id: "logic", name: "Quick Calc", verb: "Pick the bigger side, fast", seconds: 30, ghostMs: 30000 },
  chaos: { id: "chaos", name: "Campus Troll Test", verb: "3 chaotic 5-second rounds", seconds: 15, ghostMs: 16500 },
  vault: { id: "vault", name: "Blind Defuse", verb: "Cut the wire at exactly 3.00s — the timer hides", seconds: null, ghostMs: 14000 },
};

// The campus war map. x/y are hex-grid positions.
export const TERRITORIES = [
  { id: "speed", name: "Speed Zone", game: "reaction", x: 0, y: 0, tagline: "Reflexes win wars" },
  { id: "brain", name: "Brain Fortress", game: "memory", x: 1, y: 0, tagline: "Only sharp minds hold it" },
  { id: "vault", name: "Bomb Vault", game: "vault", x: 2, y: 0, tagline: "Count in your head. Cut at 3.00" },
  { id: "arena", name: "The Colosseum", game: "reaction", x: 0.5, y: 1, tagline: "The heart of the war" },
  { id: "mystery", name: "Mystery Island", game: "random", x: 1.5, y: 1, tagline: "Random game · 2× energy", bonus: 2 },
  { id: "chaos", name: "Chaos District", game: "chaos", x: 2.5, y: 1, tagline: "Survive campus chaos" },
  { id: "library", name: "Old Library", game: "logic", x: 1, y: 2, tagline: "Numbers never lie" },
  { id: "streak", name: "Streak City", game: "streak", x: 2, y: 2, tagline: "Show up daily to hold it" },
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
