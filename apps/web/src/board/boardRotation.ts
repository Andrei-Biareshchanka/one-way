import type { Player, Side } from "@one-way/core";

export type BoardRotation = 0 | 90 | 180 | 270;

const ROTATION_BY_GOAL: Record<Side, BoardRotation> = {
  top: 0,
  left: 90,
  bottom: 180,
  right: 270,
};

export const NO_ROTATION: BoardRotation = 0;

export function getBoardRotation(goal: Side): BoardRotation {
  return ROTATION_BY_GOAL[goal];
}

export function getSeatRotation(
  players: readonly Player[],
  seat: number,
): BoardRotation {
  const player = players[seat];

  return player ? getBoardRotation(player.goal) : NO_ROTATION;
}
