import { isInsideBoard, type Position } from "../board/board.js";
import { addStep, DIRECTIONS } from "../board/directions.js";
import { isOnSide } from "../board/goal.js";
import type { Side } from "../game/game.js";
import { isBlocked, type Wall } from "./walls.js";

function getOpenNeighbors(from: Position, walls: readonly Wall[]): Position[] {
  return DIRECTIONS.map((direction) => addStep(from, direction)).filter(
    (to) => isInsideBoard(to) && !isBlocked(from, to, walls),
  );
}

function toKey({ x, y }: Position): string {
  return `${x},${y}`;
}

export function hasPathToGoal(
  start: Position,
  goal: Side,
  walls: readonly Wall[],
): boolean {
  const queue = [start];
  const visited = new Set([toKey(start)]);

  for (const cell of queue) {
    if (isOnSide(cell, goal)) return true;

    for (const next of getOpenNeighbors(cell, walls)) {
      if (visited.has(toKey(next))) continue;
      visited.add(toKey(next));
      queue.push(next);
    }
  }

  return false;
}
