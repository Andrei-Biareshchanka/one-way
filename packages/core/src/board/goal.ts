import { BOARD_SIZE, type Position } from "./board.js";
import type { Side } from "../game/game.js";

const LAST = BOARD_SIZE - 1;

const IS_ON_SIDE: Record<Side, (position: Position) => boolean> = {
  top: ({ y }) => y === 0,
  bottom: ({ y }) => y === LAST,
  left: ({ x }) => x === 0,
  right: ({ x }) => x === LAST,
};

export function isOnSide(position: Position, side: Side): boolean {
  return IS_ON_SIDE[side](position);
}
