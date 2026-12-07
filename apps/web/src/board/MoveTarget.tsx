import type { Position } from "@one-way/core";
import type { KeyboardEvent } from "react";

import {
  CELL_SIZE,
  MOVE_HINT_RADIUS,
  PAWN_RADIUS,
  toScreenCenter,
  toScreenCoordinate,
} from "./boardGeometry";

interface MoveTargetProps {
  position: Position;
  colorClass: string;
  onSelect: (position: Position) => void;
}

export function MoveTarget({
  position,
  colorClass,
  onSelect,
}: MoveTargetProps) {
  const center = {
    cx: toScreenCenter(position.x),
    cy: toScreenCenter(position.y),
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;

    event.preventDefault();
    onSelect(position);
  };

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`Move to column ${position.x + 1}, row ${position.y + 1}`}
      className="group cursor-pointer outline-none"
      onClick={() => onSelect(position)}
      onKeyDown={handleKeyDown}
    >
      <rect
        x={toScreenCoordinate(position.x)}
        y={toScreenCoordinate(position.y)}
        width={CELL_SIZE}
        height={CELL_SIZE}
        rx={1}
        strokeWidth={0.6}
        className="fill-transparent group-focus-visible:stroke-slate-700"
      />
      <circle
        {...center}
        r={MOVE_HINT_RADIUS}
        className={`opacity-40 group-hover:opacity-0 ${colorClass}`}
      />
      <circle
        {...center}
        r={PAWN_RADIUS}
        className={`opacity-0 group-hover:opacity-40 group-focus-visible:opacity-40 ${colorClass}`}
      />
    </g>
  );
}
