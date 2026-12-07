import { isInsideBoard, type Position } from "./board.js";
import type { GameState, Player } from "./game.js";

const UP: Position = { x: 0, y: -1 };
const DOWN: Position = { x: 0, y: 1 };
const LEFT: Position = { x: -1, y: 0 };
const RIGHT: Position = { x: 1, y: 0 };

const STEPS = [UP, DOWN, LEFT, RIGHT] as const;

function isTaken({ x, y }: Position, players: Player[]): boolean {
  return players.some(({ position }) => position.x === x && position.y === y);
}

export function getLegalMoves({ players, turn }: GameState): Position[] {
  const player = players[turn];
  if (!player) return [];

  const { x, y } = player.position;

  return STEPS.map((step) => ({ x: x + step.x, y: y + step.y })).filter(
    (target) => isInsideBoard(target) && !isTaken(target, players),
  );
}
