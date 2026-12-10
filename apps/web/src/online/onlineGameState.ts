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
  { event: "createRoom" | "joinRoom" | "rejoinRoom" }
>;

const LOST_SEAT_REASONS: ReadonlySet<FailureReason> = new Set([
  "invalid-token",
  "room-not-found",
]);

export type FailureReason =
  ServerErrorCode | "connection-failed" | "connection-lost";

export type OnlineGameState =
  | { status: "connecting" }
  | { status: "inRoom"; room: RoomState; rejection: ServerErrorCode | null }
  | { status: "failed"; reason: FailureReason };

export type OnlineGameAction =
  | { type: "serverMessage"; message: ServerMessage }
  | { type: "connectionClosed" }
  | { type: "reset" };

export const INITIAL_ONLINE_STATE: OnlineGameState = { status: "connecting" };

export function createRoomMessage(playerCount: PlayerCount): EntryMessage {
  return { event: "createRoom", data: { playerCount } };
}

export function joinRoomMessage(roomId: string): EntryMessage {
  return { event: "joinRoom", data: { roomId } };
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
    return reduceConnectionClosed(state);
  }

  return reduceServerMessage(state, action.message);
}

function reduceConnectionClosed(state: OnlineGameState): OnlineGameState {
  if (state.status === "failed") {
    return state;
  }

  return {
    status: "failed",
    reason:
      state.status === "connecting" ? "connection-failed" : "connection-lost",
  };
}

function reduceServerMessage(
  state: OnlineGameState,
  message: ServerMessage,
): OnlineGameState {
  if (message.event === "roomState") {
    return { status: "inRoom", room: message.data, rejection: null };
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
