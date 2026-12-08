import { BOARD_SIZE, isSamePosition, type Position } from "./board.js";
import type { GameState, Side } from "./game.js";
import { getLegalMoves } from "./moves.js";
import { getNextTurn } from "./turn.js";

const LAST = BOARD_SIZE - 1;

const IS_ON_SIDE: Record<Side, (position: Position) => boolean> = {
  top: ({ y }) => y === 0,
  bottom: ({ y }) => y === LAST,
  left: ({ x }) => x === 0,
  right: ({ x }) => x === LAST,
};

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

  if (IS_ON_SIDE[current.goal](target)) {
    return { ...state, players, winner: state.turn };
  }

  return { ...state, players, turn: getNextTurn(state) };
}
