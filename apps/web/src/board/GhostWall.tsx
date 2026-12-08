import type { Wall } from "@one-way/core";

import { toWallRect } from "./boardGeometry";

interface GhostWallProps {
  wall: Wall;
  isAllowed: boolean;
  colorClass: string;
}

const FORBIDDEN_CLASS = "fill-red-200 stroke-red-700";

export function GhostWall({ wall, isAllowed, colorClass }: GhostWallProps) {
  return (
    <rect
      {...toWallRect(wall)}
      rx={0.8}
      strokeWidth={0.5}
      strokeDasharray={isAllowed ? undefined : "2 1"}
      className={`pointer-events-none ${isAllowed ? `opacity-50 ${colorClass}` : FORBIDDEN_CLASS}`}
    />
  );
}
