import type { Side } from "@one-way/core";

import { SIDE_STRIPS } from "./boardGeometry";

interface GoalSideProps {
  side: Side;
  colorClass: string;
  isWinner: boolean;
}

export function GoalSide({ side, colorClass, isWinner }: GoalSideProps) {
  const opacityClass = isWinner ? "opacity-100" : "opacity-40";

  return (
    <rect
      {...SIDE_STRIPS[side]}
      rx={1}
      aria-hidden
      className={`${opacityClass} ${colorClass}`}
    />
  );
}
