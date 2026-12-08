import { isInsideBoard, isSamePosition, type Position } from "./board.js";
import type { GameState, Player } from "./game.js";

const UP: Position = { x: 0, y: -1 };
const DOWN: Position = { x: 0, y: 1 };
const LEFT: Position = { x: -1, y: 0 };
const RIGHT: Position = { x: 1, y: 0 };

const DIRECTIONS = [UP, DOWN, LEFT, RIGHT] as const;

function addStep({ x, y }: Position, step: Position): Position {
  return { x: x + step.x, y: y + step.y };
}

function getSideDirections(direction: Position): Position[] {
  return direction.x === 0 ? [LEFT, RIGHT] : [UP, DOWN];
}

function isTaken(target: Position, players: Player[]): boolean {
  return players.some(({ position }) => isSamePosition(position, target));
}

function isFree(target: Position, players: Player[]): boolean {
  return isInsideBoard(target) && !isTaken(target, players);
}

function getMovesToward(
  from: Position,
  direction: Position,
  players: Player[],
): Position[] {
  const next = addStep(from, direction);
  if (!isTaken(next, players)) return isInsideBoard(next) ? [next] : [];

  const behind = addStep(next, direction);
  if (isFree(behind, players)) return [behind];

  return getSideDirections(direction)
    .map((side) => addStep(next, side))
    .filter((target) => isFree(target, players));
}

function removeRepeats(positions: Position[]): Position[] {
  return positions.filter(
    (position, index) =>
      positions.findIndex((other) => isSamePosition(other, position)) === index,
  );
}

export function getLegalMoves({
  players,
  turn,
  winner,
}: GameState): Position[] {
  const player = players[turn];
  if (!player || winner !== null) return [];

  return removeRepeats(
    DIRECTIONS.flatMap((direction) =>
      getMovesToward(player.position, direction, players),
    ),
  );
}
