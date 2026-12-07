import type { Position } from "@one-way/core";

import { CELL_SIZE, toScreenCoordinate } from "./boardGeometry";

interface WinnerCellProps {
  position: Position;
  fillClass: string;
  strokeClass: string;
}

export function WinnerCell({
  position,
  fillClass,
  strokeClass,
}: WinnerCellProps) {
  return (
    <rect
      x={toScreenCoordinate(position.x)}
      y={toScreenCoordinate(position.y)}
      width={CELL_SIZE}
      height={CELL_SIZE}
      rx={1}
      strokeWidth={0.8}
      aria-hidden
      className={`[fill-opacity:0.25] ${fillClass} ${strokeClass}`}
    />
  );
}
