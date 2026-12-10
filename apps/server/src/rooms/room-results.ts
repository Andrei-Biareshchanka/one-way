import type { ServerErrorCode } from "@one-way/core";

export interface Seating {
  roomId: string;
  seat: number;
}

export type JoinRoomResult =
  | ({ ok: true } & Seating)
  | {
      ok: false;
      code: Extract<ServerErrorCode, "room-not-found" | "room-full">;
    };

export type RejoinRoomResult =
  | ({ ok: true } & Seating)
  | {
      ok: false;
      code: Extract<ServerErrorCode, "room-not-found" | "invalid-token">;
    };

export type ActionErrorCode = Extract<
  ServerErrorCode,
  | "not-in-room"
  | "game-not-started"
  | "game-over"
  | "not-your-turn"
  | "illegal-move"
  | "illegal-wall"
>;

export type ActionResult = { ok: true } | { ok: false; code: ActionErrorCode };

export const ACTION_DONE: ActionResult = { ok: true };

export function refuse(code: ActionErrorCode): ActionResult {
  return { ok: false, code };
}
