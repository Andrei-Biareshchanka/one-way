import type { ServerErrorCode, ServerMessage } from "@one-way/core";

import type { Room } from "../rooms/room.js";

export function roomStateMessage(room: Room, seat: number): ServerMessage {
  return {
    event: "roomState",
    data: {
      roomId: room.id,
      seat,
      joinedCount: room.joinedCount,
      game: room.game,
    },
  };
}

export function errorMessage(code: ServerErrorCode): ServerMessage {
  return { event: "error", data: { code } };
}
