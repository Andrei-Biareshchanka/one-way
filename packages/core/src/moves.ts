import { isInsideBoard, isSamePosition, type Position } from "./board.js";
import type { GameState, Player } from "./game.js";
import { isBlocked } from "./walls.js";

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

type Obstacles = Pick<GameState, "players" | "walls">;

function isOpen(from: Position, to: Position, { walls }: Obstacles): boolean {
  return isInsideBoard(to) && !isBlocked(from, to, walls);
}

function canLand(from: Position, to: Position, obstacles: Obstacles): boolean {
  return isOpen(from, to, obstacles) && !isTaken(to, obstacles.players);
}

function getMovesToward(
  from: Position,
  direction: Position,
  obstacles: Obstacles,
): Position[] {
  const next = addStep(from, direction);
  if (!isOpen(from, next, obstacles)) return [];
  if (!isTaken(next, obstacles.players)) return [next];

  const behind = addStep(next, direction);
  if (canLand(next, behind, obstacles)) return [behind];

  return getSideDirections(direction)
    .map((side) => addStep(next, side))
    .filter((target) => canLand(next, target, obstacles));
}

function removeRepeats(positions: Position[]): Position[] {
  return positions.filter(
    (position, index) =>
      positions.findIndex((other) => isSamePosition(other, position)) === index,
  );
}

export function getLegalMoves({
  players,
  walls,
  turn,
  winner,
}: GameState): Position[] {
  const player = players[turn];
  if (!player || winner !== null) return [];

  return removeRepeats(
    DIRECTIONS.flatMap((direction) =>
      getMovesToward(player.position, direction, { players, walls }),
    ),
  );
}
