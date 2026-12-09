import type { Position } from "./board.js";

export const UP: Position = { x: 0, y: -1 };
export const DOWN: Position = { x: 0, y: 1 };
export const LEFT: Position = { x: -1, y: 0 };
export const RIGHT: Position = { x: 1, y: 0 };

export const DIRECTIONS = [UP, DOWN, LEFT, RIGHT] as const;

export function addStep({ x, y }: Position, step: Position): Position {
  return { x: x + step.x, y: y + step.y };
}
