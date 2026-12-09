import type { GameState } from "../game/game.js";
import { getLegalMoves } from "./moves.js";

function canAct(state: GameState, turn: number): boolean {
  const hasWalls = Boolean(state.players[turn]?.wallsLeft);

  return hasWalls || getLegalMoves({ ...state, turn }).length > 0;
}

export function getNextTurn(state: GameState): number {
  const { turn, players } = state;
  const order = players.map((_, index) => (turn + 1 + index) % players.length);

  return order.find((candidate) => canAct(state, candidate)) ?? turn;
}
