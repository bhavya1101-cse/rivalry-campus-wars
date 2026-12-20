import ReactionGame from "./ReactionGame.jsx";
import MemoryGame from "./MemoryGame.jsx";
import LogicGame from "./LogicGame.jsx";
import { rng } from "../lib/utils.js";

export const GAME_COMPONENTS = { reaction: ReactionGame, memory: MemoryGame, logic: LogicGame };

// "Good score" bar used as the target in war challenges
export const TARGETS = { reaction: 220, memory: 160, logic: 200 };

// Simulated opponent scores (tournaments)
export function botScore(game, seed) {
  const r = rng(`${game}-bot-${seed}`);
  const base = { reaction: [130, 300], memory: [70, 260], logic: [110, 290] }[game];
  return Math.round(base[0] + r() * (base[1] - base[0]));
}
