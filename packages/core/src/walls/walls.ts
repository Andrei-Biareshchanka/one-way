import type { Position } from "../board/board.js";

export type WallDirection = "horizontal" | "vertical";

export interface Wall extends Position {
  direction: WallDirection;
}

export interface PlacedWall extends Wall {
  owner: number;
}

function coversStep(wall: Wall, from: Position, to: Position): boolean {
  if (from.x === to.x) {
    return (
      wall.direction === "horizontal" &&
      wall.y === Math.min(from.y, to.y) &&
      (wall.x === from.x || wall.x === from.x - 1)
    );
  }

  return (
    wall.direction === "vertical" &&
    wall.x === Math.min(from.x, to.x) &&
    (wall.y === from.y || wall.y === from.y - 1)
  );
}

export function isBlocked(
  from: Position,
  to: Position,
  walls: readonly Wall[],
): boolean {
  return walls.some((wall) => coversStep(wall, from, to));
}
