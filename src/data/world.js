// Colleges are factions. Standings shown in the game are simulated demo data.
export const COLLEGES = {
  BVRIT: { id: "BVRIT", name: "BVRIT", full: "B V Raju Institute of Technology", color: "#22d3ee" },
  VNR: { id: "VNR", name: "VNR", full: "VNR VJIET", color: "#f472b6" },
  CBIT: { id: "CBIT", name: "CBIT", full: "Chaitanya Bharathi Institute of Technology", color: "#a3e635" },
  CMR: { id: "CMR", name: "CMR", full: "CMR College of Engineering", color: "#fb923c" },
  MGIT: { id: "MGIT", name: "MGIT", full: "Mahatma Gandhi Institute of Technology", color: "#a78bfa" },
};
export const COLLEGE_IDS = Object.keys(COLLEGES);

// Games available in territories
export const GAMES = {
  reaction: { id: "reaction", name: "Reflex Rush", verb: "Tap the targets before they vanish", seconds: 30 },
  memory: { id: "memory", name: "Pattern Lock", verb: "Repeat the glowing sequence", seconds: null },
  logic: { id: "logic", name: "Quick Calc", verb: "Pick the bigger number, fast", seconds: 40 },
};

// The campus war map. x/y are hex-grid positions in the SVG map.
export const TERRITORIES = [
  { id: "speed", name: "Speed Zone", game: "reaction", x: 0, y: 0, tagline: "Reflexes win wars" },
  { id: "brain", name: "Brain Fortress", game: "memory", x: 1, y: 0, tagline: "Only sharp minds hold it" },
  { id: "cyber", name: "Cyber District", game: "logic", x: 2, y: 0, tagline: "Numbers never lie" },
  { id: "arena", name: "The Colosseum", game: "reaction", x: 0.5, y: 1, tagline: "The heart of the war" },
  { id: "mystery", name: "Mystery Island", game: "random", x: 1.5, y: 1, tagline: "Random game · 2× energy", bonus: 2 },
  { id: "library", name: "Old Library", game: "memory", x: 2.5, y: 1, tagline: "Memory is power" },
  { id: "market", name: "Night Market", game: "logic", x: 1, y: 2, tagline: "Trade fast, think faster" },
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
  { id: "first-blood", name: "First Blood", hint: "Win your first challenge" },
  { id: "conqueror", name: "Conqueror", hint: "Capture a territory for your college" },
  { id: "defender", name: "Territory Defender", hint: "Defend a territory under attack" },
  { id: "comeback", name: "Comeback King", hint: "Win a Revenge Protocol" },
  { id: "duelist", name: "Duelist", hint: "Send a duel challenge" },
  { id: "squad", name: "Squad Leader", hint: "Create a squad" },
  { id: "champion", name: "Champion", hint: "Win a tournament" },
  { id: "loyal", name: "Loyal Warrior", hint: "Reach a 3-day streak" },
];

export const BOT_NAMES = [
  "NeonNinja", "ByteBandit", "PixelPirate", "Shadow_77", "QuickSilver", "CodeKraken", "Blaze", "Viper",
  "Nova", "Ghost", "Rogue", "Titan", "Echo", "Phantom", "Zephyr", "Raptor", "Orbit", "Frost", "Ember", "Comet",
];

export const tierFor = (xp) => [...TIERS].reverse().find((t) => xp >= t.min) || TIERS[0];
export const levelFor = (xp) => Math.floor(xp / 150) + 1;
