import { z } from "zod";

import type { GameState, PlayerCount } from "../game/game.js";

export const ROOM_CODE_PATTERN = /^\d{6}$/;
export const ROOM_ID_PATTERN = /^[a-z0-9]{16}$/;
export const ROOM_REFERENCE_PATTERN = /^(\d{6}|[a-z0-9]{16})$/;
const PLAYER_TOKEN_MAX_LENGTH = 64;
export const SEAT_TAKEN_CLOSE_CODE = 4001;

const playerCountSchema = z.union([
  z.literal(2),
  z.literal(4),
]) satisfies z.ZodType<PlayerCount>;

const positionSchema = z.strictObject({
  x: z.number().int(),
  y: z.number().int(),
});

const wallSchema = z.strictObject({
  ...positionSchema.shape,
  direction: z.enum(["horizontal", "vertical"]),
});

const clientMessageSchema = z.discriminatedUnion("event", [
  z.strictObject({
    event: z.literal("createRoom"),
    data: z.strictObject({ playerCount: playerCountSchema }),
  }),
  z.strictObject({
    event: z.literal("findGame"),
    data: z.strictObject({ playerCount: playerCountSchema }),
  }),
  z.strictObject({
    event: z.literal("joinRoom"),
    data: z.strictObject({
      roomId: z.string().regex(ROOM_REFERENCE_PATTERN),
    }),
  }),
  z.strictObject({
    event: z.literal("rejoinRoom"),
    data: z.strictObject({
      roomId: z.string().regex(ROOM_ID_PATTERN),
      playerToken: z.string().min(1).max(PLAYER_TOKEN_MAX_LENGTH),
    }),
  }),
  z.strictObject({ event: z.literal("move"), data: positionSchema }),
  z.strictObject({ event: z.literal("placeWall"), data: wallSchema }),
]);

export type ClientMessage = z.infer<typeof clientMessageSchema>;

export type ServerErrorCode =
  | "invalid-message"
  | "room-not-found"
  | "room-full"
  | "too-many-attempts"
  | "invalid-token"
  | "not-in-room"
  | "already-in-room"
  | "game-not-started"
  | "game-over"
  | "not-your-turn"
  | "illegal-move"
  | "illegal-wall";

export type SeatStatus = "empty" | "online" | "offline";

export interface RoomState {
  roomId: string;
  roomCode: string | null;
  seat: number;
  playerToken: string;
  joinedCount: number;
  seats: SeatStatus[];
  game: GameState;
}

export type ServerMessage =
  | { event: "roomState"; data: RoomState }
  | { event: "searching"; data: { playerCount: PlayerCount } }
  | { event: "error"; data: { code: ServerErrorCode } };

export function parseClientMessage(input: unknown): ClientMessage | null {
  const result = clientMessageSchema.safeParse(input);

  return result.success ? result.data : null;
}
