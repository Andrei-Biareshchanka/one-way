import type { Position } from "@one-way/core";

import { PAWN_RADIUS, toScreenCenter } from "./boardGeometry";

interface PawnProps {
  position: Position;
  colorClass: string;
}

export function Pawn({ position, colorClass }: PawnProps) {
  return (
    <circle
      cx={toScreenCenter(position.x)}
      cy={toScreenCenter(position.y)}
      r={PAWN_RADIUS}
      strokeWidth={0.6}
      className={`stroke-black/30 ${colorClass}`}
    />
  );
}
