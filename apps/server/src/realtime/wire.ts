import {
  type ClientMessage,
  type PlayerCount,
  parseClientMessage,
  type SeatStatus,
  type ServerErrorCode,
  type ServerMessage,
} from "@one-way/core";
import { type RawData, WebSocket } from "ws";

import type { Room } from "../rooms/room.js";

export function parseIncoming(data: RawData): ClientMessage | null {
  try {
    return parseClientMessage(JSON.parse(data.toString()));
  } catch {
    return null;
  }
}

export function send(client: WebSocket, message: ServerMessage): void {
  if (client.readyState === WebSocket.OPEN) {
    client.send(JSON.stringify(message));
  }
}

export function roomStateMessage(
  room: Room,
  seat: number,
  seats: SeatStatus[],
): ServerMessage {
  return {
    event: "roomState",
    data: {
      roomId: room.id,
      roomCode: room.code,
      seat,
      playerToken: room.seatTokens[seat] ?? "",
      joinedCount: room.joinedCount,
      seats,
      game: room.game,
    },
  };
}

export function searchingMessage(playerCount: PlayerCount): ServerMessage {
  return { event: "searching", data: { playerCount } };
}

export function errorMessage(code: ServerErrorCode): ServerMessage {
  return { event: "error", data: { code } };
}
