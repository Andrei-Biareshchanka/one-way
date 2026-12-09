import { getLegalMoves, type Position } from "@one-way/core";

import type { Room } from "./room.js";
import type { ActionErrorCode } from "./room-results.js";

export function getTurnRefusal(
  room: Room,
  seat: number,
): ActionErrorCode | null {
  if (room.joinedCount < room.game.players.length) {
    return "game-not-started";
  }

  if (room.game.winner !== null) {
    return "game-over";
  }

  return room.game.turn === seat ? null : "not-your-turn";
}

export function isLegalMove(room: Room, target: Position): boolean {
  return getLegalMoves(room.game).some(
    ({ x, y }) => x === target.x && y === target.y,
  );
}
