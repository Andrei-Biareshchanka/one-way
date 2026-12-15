import type { ServerMessage } from "@one-way/core";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isRoomStateData(data: unknown): boolean {
  return (
    isRecord(data) &&
    typeof data.roomId === "string" &&
    (typeof data.roomCode === "string" || data.roomCode === null) &&
    typeof data.seat === "number" &&
    typeof data.playerToken === "string" &&
    typeof data.joinedCount === "number" &&
    Array.isArray(data.seats) &&
    isRecord(data.game) &&
    Array.isArray(data.game.players)
  );
}

function isServerMessage(value: unknown): value is ServerMessage {
  if (!isRecord(value)) {
    return false;
  }
  if (value.event === "roomState") {
    return isRoomStateData(value.data);
  }
  if (value.event === "searching") {
    return isRecord(value.data) && typeof value.data.playerCount === "number";
  }

  return (
    value.event === "error" &&
    isRecord(value.data) &&
    typeof value.data.code === "string"
  );
}

export function parseServerMessage(text: unknown): ServerMessage | null {
  if (typeof text !== "string") {
    return null;
  }
  try {
    const value: unknown = JSON.parse(text);

    return isServerMessage(value) ? value : null;
  } catch {
    return null;
  }
}
