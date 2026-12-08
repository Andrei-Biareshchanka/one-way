import type { GameState } from "./game.js";

export function getNextTurn({ turn, players }: GameState): number {
  return (turn + 1) % players.length;
}
