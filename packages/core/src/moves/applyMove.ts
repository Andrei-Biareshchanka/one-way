import { isSamePosition, type Position } from "../board/board.js";
import { isOnSide } from "../board/goal.js";
import type { GameState } from "../game/game.js";
import { getLegalMoves } from "./moves.js";
import { getNextTurn } from "./turn.js";

function isLegalMove(state: GameState, target: Position): boolean {
  return getLegalMoves(state).some((move) => isSamePosition(move, target));
}

export function applyMove(state: GameState, target: Position): GameState {
  const current = state.players[state.turn];
  if (!current || !isLegalMove(state, target)) {
    throw new Error(`Illegal move to (${target.x}, ${target.y})`);
  }

  const players = state.players.map((player) =>
    player === current ? { ...player, position: { ...target } } : player,
  );

  if (isOnSide(target, current.goal)) {
    return { ...state, players, winner: state.turn };
  }

  return { ...state, players, turn: getNextTurn({ ...state, players }) };
}
