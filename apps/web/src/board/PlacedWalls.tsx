import type { PlacedWall } from "@one-way/core";

import { toWallRect } from "./boardGeometry";
import { getPlayerStyle } from "./playerStyles";

interface PlacedWallsProps {
  walls: PlacedWall[];
}

export function PlacedWalls({ walls }: PlacedWallsProps) {
  return walls.map((wall) => (
    <rect
      key={`${wall.x}-${wall.y}`}
      {...toWallRect(wall)}
      rx={0.8}
      className={getPlayerStyle(wall.owner).fillClass}
    />
  ));
}
