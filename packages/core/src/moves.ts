import { isInsideBoard, isSamePosition, type Position } from "./board.js";
import type { GameState, Player } from "./game.js";

const UP: Position = { x: 0, y: -1 };
const DOWN: Position = { x: 0, y: 1 };
const LEFT: Position = { x: -1, y: 0 };
const RIGHT: Position = { x: 1, y: 0 };

const STEPS = [UP, DOWN, LEFT, RIGHT] as const;

function isTaken(target: Position, players: Player[]): boolean {
  return players.some(({ position }) => isSamePosition(position, target));
}

export function getLegalMoves({
  players,
  turn,
  winner,
}: GameState): Position[] {
  const player = players[turn];
  if (!player || winner !== null) return [];

  const { x, y } = player.position;

  return STEPS.map((step) => ({ x: x + step.x, y: y + step.y })).filter(
    (target) => isInsideBoard(target) && !isTaken(target, players),
  );
}
