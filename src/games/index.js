import ReactionGame from "./ReactionGame.jsx";
import MemoryGame from "./MemoryGame.jsx";
import LogicGame from "./LogicGame.jsx";
import ChaosGame from "./ChaosGame.jsx";
import VaultGame from "./VaultGame.jsx";
import ColorGame from "./ColorGame.jsx";
import GridGame from "./GridGame.jsx";
import { rng } from "../lib/utils.js";

export const GAME_COMPONENTS = { reaction: ReactionGame, memory: MemoryGame, logic: LogicGame, chaos: ChaosGame, vault: VaultGame, color: ColorGame, grid: GridGame };
export const PLAYABLE = Object.keys(GAME_COMPONENTS);

// The rival champion's score in a war battle (what you race against on the ghost bar)
export const TARGETS = { reaction: 170, memory: 150, logic: 160, chaos: 180, vault: 190, color: 170, grid: 170 };

// Simulated opponent scores (tournaments / ghost rivals)
export function botScore(game, seed) {
  const r = rng(`${game}-bot-${seed}`);
  const base = { reaction: [90, 240], memory: [70, 240], logic: [90, 230], chaos: [90, 260], vault: [110, 270], color: [90, 230], grid: [90, 230] }[game];
  return Math.round(base[0] + r() * (base[1] - base[0]));
}
