import type { Position } from "@one-way/core";

import { MOVE_HINT_RADIUS, toScreenCenter } from "./boardGeometry";

interface MoveHintProps {
  position: Position;
  colorClass: string;
}

export function MoveHint({ position, colorClass }: MoveHintProps) {
  return (
    <circle
      cx={toScreenCenter(position.x)}
      cy={toScreenCenter(position.y)}
      r={MOVE_HINT_RADIUS}
      className={`opacity-40 ${colorClass}`}
    />
  );
}
