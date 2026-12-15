import type {
  ClientMessage,
  PlayerCount,
  RoomState,
  SeatStatus,
  ServerErrorCode,
  ServerMessage,
} from "@one-way/core";

export type EntryMessage = Extract<
  ClientMessage,
  { event: "createRoom" | "findGame" | "joinRoom" | "rejoinRoom" }
>;

const LOST_SEAT_REASONS: ReadonlySet<FailureReason> = new Set([
  "invalid-token",
  "room-not-found",
]);

export type FailureReason =
  ServerErrorCode | "connection-failed" | "connection-lost" | "seat-taken";

export type OnlineGameState =
  | { status: "connecting" }
  | { status: "searching" }
  | { status: "inRoom"; room: RoomState; rejection: ServerErrorCode | null }
  | { status: "reconnecting"; room: RoomState; attempt: number }
  | { status: "failed"; reason: FailureReason };

export type OnlineGameAction =
  | { type: "serverMessage"; message: ServerMessage }
  | { type: "connectionClosed"; isSeatTaken: boolean }
  | { type: "reset" };

export const INITIAL_ONLINE_STATE: OnlineGameState = { status: "connecting" };

export const RECONNECT_DELAYS_MS = [1000, 2000, 4000, 8000, 8000];
const LONGEST_RECONNECT_DELAY_MS = 8000;

export function createRoomMessage(playerCount: PlayerCount): EntryMessage {
  return { event: "createRoom", data: { playerCount } };
}

export function findGameMessage(playerCount: PlayerCount): EntryMessage {
  return { event: "findGame", data: { playerCount } };
}

export function joinRoomMessage(roomId: string): EntryMessage {
  return { event: "joinRoom", data: { roomId } };
}

export function rejoinRoomMessage(room: RoomState): EntryMessage {
  return {
    event: "rejoinRoom",
    data: { roomId: room.roomId, playerToken: room.playerToken },
  };
}

export function getReconnectDelay(attempt: number): number {
  return RECONNECT_DELAYS_MS[attempt] ?? LONGEST_RECONNECT_DELAY_MS;
}

export function withSavedSeat(
  entryMessage: EntryMessage,
  playerToken: string | null,
): EntryMessage {
  if (entryMessage.event !== "joinRoom" || playerToken === null) {
    return entryMessage;
  }

  return {
    event: "rejoinRoom",
    data: { roomId: entryMessage.data.roomId, playerToken },
  };
}

export function isSeatLost(reason: FailureReason): boolean {
  return LOST_SEAT_REASONS.has(reason);
}

export function getNewSearchPath(): string {
  return `/play?round=${Date.now()}`;
}

export function getRoomPath(roomId: string): string {
  return `/room/${roomId}`;
}

export function onlineGameReducer(
  state: OnlineGameState,
  action: OnlineGameAction,
): OnlineGameState {
  if (action.type === "reset") {
    return INITIAL_ONLINE_STATE;
  }
  if (action.type === "connectionClosed") {
    return reduceConnectionClosed(state, action.isSeatTaken);
  }

  return reduceServerMessage(state, action.message);
}

function reduceConnectionClosed(
  state: OnlineGameState,
  isSeatTaken: boolean,
): OnlineGameState {
  if (state.status === "failed") {
    return state;
  }
  if (isSeatTaken) {
    return { status: "failed", reason: "seat-taken" };
  }
  if (state.status === "inRoom") {
    return { status: "reconnecting", room: state.room, attempt: 0 };
  }
  if (state.status === "reconnecting") {
    return reduceFailedReconnect(state);
  }

  return { status: "failed", reason: "connection-failed" };
}

function reduceFailedReconnect(
  state: Extract<OnlineGameState, { status: "reconnecting" }>,
): OnlineGameState {
  const attempt = state.attempt + 1;
  if (attempt >= RECONNECT_DELAYS_MS.length) {
    return { status: "failed", reason: "connection-lost" };
  }

  return { ...state, attempt };
}

function reduceServerMessage(
  state: OnlineGameState,
  message: ServerMessage,
): OnlineGameState {
  if (message.event === "roomState") {
    return { status: "inRoom", room: message.data, rejection: null };
  }
  if (message.event === "searching") {
    return { status: "searching" };
  }
  if (state.status === "inRoom") {
    return { ...state, rejection: message.data.code };
  }

  return { status: "failed", reason: message.data.code };
}

export function getWaitingHeadline(seats: SeatStatus[]): string {
  const missing = seats.filter((status) => status === "empty").length;
  if (missing === 1 && seats.length === 2) {
    return "Waiting for your opponent…";
  }
  if (missing === 1) {
    return "Waiting for 1 more player…";
  }

  return `Waiting for ${missing} more players…`;
}

export function toPlayerCount(playerTotal: number): PlayerCount {
  return playerTotal === 4 ? 4 : 2;
}

export function isWaitingForPlayers(room: RoomState): boolean {
  return room.joinedCount < room.game.players.length;
}

export function isMyTurn(room: RoomState): boolean {
  const { game, seat } = room;

  return (
    !isWaitingForPlayers(room) && game.winner === null && game.turn === seat
  );
}

export function isOpponentAbsent(room: RoomState): boolean {
  const isGameRunning = !isWaitingForPlayers(room) && room.game.winner === null;
  const hasOfflineOpponent = room.seats.some(
    (status, seat) => seat !== room.seat && status === "offline",
  );

  return isGameRunning && room.seats.length === 2 && hasOfflineOpponent;
}
