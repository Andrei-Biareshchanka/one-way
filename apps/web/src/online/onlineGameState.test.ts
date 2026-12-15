import { createGame, type RoomState, type ServerMessage } from "@one-way/core";
import { describe, expect, it, vi } from "vitest";

import {
  createRoomMessage,
  INITIAL_ONLINE_STATE,
  isMyTurn,
  findGameMessage,
  getNewSearchPath,
  getReconnectDelay,
  getRoomPath,
  getWaitingHeadline,
  isOpponentAbsent,
  isSeatLost,
  isWaitingForPlayers,
  joinRoomMessage,
  type OnlineGameAction,
  onlineGameReducer,
  type OnlineGameState,
  RECONNECT_DELAYS_MS,
  rejoinRoomMessage,
  toPlayerCount,
  withSavedSeat,
} from "./onlineGameState";

function makeRoom(overrides: Partial<RoomState> = {}): RoomState {
  return {
    roomId: "k3x9a0d7qm2zt8vb",
    roomCode: "123456",
    seat: 0,
    playerToken: "token-0",
    joinedCount: 2,
    seats: ["online", "online"],
    game: createGame(2),
    ...overrides,
  };
}

function roomStateMessage(room: RoomState): ServerMessage {
  return { event: "roomState", data: room };
}

const IN_ROOM = {
  status: "inRoom",
  room: makeRoom(),
  rejection: null,
} satisfies OnlineGameState;

const CONNECTION_CLOSED: OnlineGameAction = {
  type: "connectionClosed",
  isSeatTaken: false,
};

function reconnecting(attempt: number): OnlineGameState {
  return { status: "reconnecting", room: IN_ROOM.room, attempt };
}

describe("messages that open a room", () => {
  it("asks the server to create a room", () => {
    expect(createRoomMessage(4)).toEqual({
      event: "createRoom",
      data: { playerCount: 4 },
    });
  });

  it("asks the server to join a room", () => {
    expect(joinRoomMessage("123456")).toEqual({
      event: "joinRoom",
      data: { roomId: "123456" },
    });
  });
});

describe("onlineGameReducer", () => {
  it("starts in the connecting state", () => {
    expect(INITIAL_ONLINE_STATE).toEqual({ status: "connecting" });
  });

  it("goes back to connecting on reset", () => {
    expect(onlineGameReducer(IN_ROOM, { type: "reset" })).toEqual(
      INITIAL_ONLINE_STATE,
    );
  });

  it("enters the room when the server sends its state", () => {
    const room = makeRoom();

    const state = onlineGameReducer(INITIAL_ONLINE_STATE, {
      type: "serverMessage",
      message: roomStateMessage(room),
    });

    expect(state).toEqual({ status: "inRoom", room, rejection: null });
  });

  it("takes the newest room state", () => {
    const newer = makeRoom({ joinedCount: 2, seat: 1 });

    const state = onlineGameReducer(IN_ROOM, {
      type: "serverMessage",
      message: roomStateMessage(newer),
    });

    expect(state).toMatchObject({ status: "inRoom", room: newer });
  });

  it("fails when the server refuses to open the room", () => {
    const state = onlineGameReducer(INITIAL_ONLINE_STATE, {
      type: "serverMessage",
      message: { event: "error", data: { code: "room-full" } },
    });

    expect(state).toEqual({ status: "failed", reason: "room-full" });
  });

  it("remembers a refused action and keeps the room", () => {
    const state = onlineGameReducer(IN_ROOM, {
      type: "serverMessage",
      message: { event: "error", data: { code: "illegal-move" } },
    });

    expect(state).toEqual({ ...IN_ROOM, rejection: "illegal-move" });
  });

  it("forgets the refusal when a new state arrives", () => {
    const refused = { ...IN_ROOM, rejection: "illegal-move" as const };

    const state = onlineGameReducer(refused, {
      type: "serverMessage",
      message: roomStateMessage(makeRoom()),
    });

    expect(state).toMatchObject({ rejection: null });
  });

  it("fails with connection-failed if the socket closes before the room opens", () => {
    expect(onlineGameReducer(INITIAL_ONLINE_STATE, CONNECTION_CLOSED)).toEqual({
      status: "failed",
      reason: "connection-failed",
    });
  });

  it("starts reconnecting if the socket closes inside a room", () => {
    expect(onlineGameReducer(IN_ROOM, CONNECTION_CLOSED)).toEqual({
      status: "reconnecting",
      room: IN_ROOM.room,
      attempt: 0,
    });
  });

  it("counts a failed reconnect attempt", () => {
    expect(onlineGameReducer(reconnecting(0), CONNECTION_CLOSED)).toEqual(
      reconnecting(1),
    );
  });

  it("gives up with connection-lost after the last attempt", () => {
    const lastAttempt = reconnecting(RECONNECT_DELAYS_MS.length - 1);

    expect(onlineGameReducer(lastAttempt, CONNECTION_CLOSED)).toEqual({
      status: "failed",
      reason: "connection-lost",
    });
  });

  it("goes back into the room when a reconnect works", () => {
    const room = makeRoom();

    const state = onlineGameReducer(reconnecting(2), {
      type: "serverMessage",
      message: roomStateMessage(room),
    });

    expect(state).toEqual({ status: "inRoom", room, rejection: null });
  });

  it("fails when the server refuses a reconnect", () => {
    const state = onlineGameReducer(reconnecting(0), {
      type: "serverMessage",
      message: { event: "error", data: { code: "room-not-found" } },
    });

    expect(state).toEqual({ status: "failed", reason: "room-not-found" });
  });

  it("does not reconnect when another tab took the seat", () => {
    expect(
      onlineGameReducer(IN_ROOM, {
        type: "connectionClosed",
        isSeatTaken: true,
      }),
    ).toEqual({ status: "failed", reason: "seat-taken" });
  });

  it("keeps the first reason when the socket closes after a failure", () => {
    const failed: OnlineGameState = { status: "failed", reason: "room-full" };

    expect(onlineGameReducer(failed, CONNECTION_CLOSED)).toBe(failed);
  });
});

describe("getReconnectDelay", () => {
  it("waits longer after every attempt", () => {
    const delays = RECONNECT_DELAYS_MS.map((_, attempt) =>
      getReconnectDelay(attempt),
    );

    expect(delays).toEqual([...delays].sort((a, b) => a - b));
    expect(delays[0]).toBeLessThan(delays.at(-1) ?? 0);
  });

  it("keeps the longest delay after the list ends", () => {
    expect(getReconnectDelay(RECONNECT_DELAYS_MS.length)).toBe(
      RECONNECT_DELAYS_MS.at(-1),
    );
  });
});

describe("rejoinRoomMessage", () => {
  it("uses the room and the token of the player", () => {
    expect(rejoinRoomMessage(makeRoom())).toEqual({
      event: "rejoinRoom",
      data: { roomId: "k3x9a0d7qm2zt8vb", playerToken: "token-0" },
    });
  });
});

describe("withSavedSeat", () => {
  it("rejoins a room when a token is saved", () => {
    expect(withSavedSeat(joinRoomMessage("123456"), "token-a")).toEqual({
      event: "rejoinRoom",
      data: { roomId: "123456", playerToken: "token-a" },
    });
  });

  it("joins as a new player when no token is saved", () => {
    const entry = joinRoomMessage("123456");

    expect(withSavedSeat(entry, null)).toBe(entry);
  });

  it("always creates a new room from the create page", () => {
    const entry = createRoomMessage(2);

    expect(withSavedSeat(entry, "token-a")).toBe(entry);
  });
});

describe("isSeatLost", () => {
  it.each(["invalid-token", "room-not-found"] as const)(
    "is true for %s",
    (reason) => {
      expect(isSeatLost(reason)).toBe(true);
    },
  );

  it.each(["room-full", "connection-lost"] as const)(
    "is false for %s",
    (reason) => {
      expect(isSeatLost(reason)).toBe(false);
    },
  );
});

describe("getRoomPath", () => {
  it("builds the link of a room", () => {
    expect(getRoomPath("123456")).toBe("/room/123456");
  });
});

describe("isWaitingForPlayers", () => {
  it("is true until every seat is taken", () => {
    expect(isWaitingForPlayers(makeRoom({ joinedCount: 1 }))).toBe(true);
    expect(isWaitingForPlayers(makeRoom({ joinedCount: 2 }))).toBe(false);
  });
});

describe("isMyTurn", () => {
  it("is true for the player on turn", () => {
    expect(isMyTurn(makeRoom({ seat: 0 }))).toBe(true);
  });

  it("is false for the other player", () => {
    expect(isMyTurn(makeRoom({ seat: 1 }))).toBe(false);
  });

  it("is false while players are missing", () => {
    expect(isMyTurn(makeRoom({ seat: 0, joinedCount: 1 }))).toBe(false);
  });

  it("is false after the game is over", () => {
    const game = { ...createGame(2), winner: 0 };

    expect(isMyTurn(makeRoom({ seat: 0, game }))).toBe(false);
  });
});

describe("toPlayerCount", () => {
  it("gives 4 for four players and 2 otherwise", () => {
    expect(toPlayerCount(4)).toBe(4);
    expect(toPlayerCount(2)).toBe(2);
  });
});

describe("getWaitingHeadline", () => {
  it("asks for the opponent in a game for two", () => {
    expect(getWaitingHeadline(["online", "empty"])).toBe(
      "Waiting for your opponent…",
    );
  });

  it("counts the missing players in a game for four", () => {
    expect(getWaitingHeadline(["online", "empty", "empty", "empty"])).toBe(
      "Waiting for 3 more players…",
    );
    expect(getWaitingHeadline(["online", "online", "online", "empty"])).toBe(
      "Waiting for 1 more player…",
    );
  });

  it("does not count a player who left as missing", () => {
    expect(getWaitingHeadline(["online", "offline", "empty", "empty"])).toBe(
      "Waiting for 2 more players…",
    );
  });
});

describe("finding a game", () => {
  const SEARCHING = {
    event: "searching",
    data: { playerCount: 2 },
  } satisfies ServerMessage;

  it("builds the message that starts a search", () => {
    expect(findGameMessage(2)).toEqual({
      event: "findGame",
      data: { playerCount: 2 },
    });
  });

  it("shows the search when the server says it started", () => {
    expect(
      onlineGameReducer(INITIAL_ONLINE_STATE, {
        type: "serverMessage",
        message: SEARCHING,
      }),
    ).toEqual({ status: "searching" });
  });

  it("enters the room when an opponent is found", () => {
    const room = makeRoom();

    expect(
      onlineGameReducer(
        { status: "searching" },
        { type: "serverMessage", message: roomStateMessage(room) },
      ),
    ).toEqual({ status: "inRoom", room, rejection: null });
  });

  it("fails when the connection closes during the search", () => {
    expect(
      onlineGameReducer({ status: "searching" }, CONNECTION_CLOSED),
    ).toEqual({ status: "failed", reason: "connection-failed" });
  });
});

describe("isOpponentAbsent", () => {
  it("is true when the opponent is offline during a game", () => {
    const room = makeRoom({ seats: ["online", "offline"] });

    expect(isOpponentAbsent(room)).toBe(true);
  });

  it("is false when the opponent is online", () => {
    expect(isOpponentAbsent(makeRoom())).toBe(false);
  });

  it("looks at the opponent and not at your own seat", () => {
    const room = makeRoom({ seat: 1, seats: ["online", "offline"] });

    expect(isOpponentAbsent(room)).toBe(false);
  });

  it("is false while the room waits for players", () => {
    const room = makeRoom({ joinedCount: 1, seats: ["online", "empty"] });

    expect(isOpponentAbsent(room)).toBe(false);
  });

  it("is false after the game is over", () => {
    const room = makeRoom({
      seats: ["online", "offline"],
      game: { ...createGame(2), winner: 0 },
    });

    expect(isOpponentAbsent(room)).toBe(false);
  });

  it("is false in a game for four players", () => {
    const room = makeRoom({
      joinedCount: 4,
      seats: ["online", "offline", "online", "online"],
      game: createGame(4),
    });

    expect(isOpponentAbsent(room)).toBe(false);
  });
});

describe("getNewSearchPath", () => {
  it("gives a different address each time so the search starts again", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1000);
    const first = getNewSearchPath();
    vi.setSystemTime(2000);
    const second = getNewSearchPath();
    vi.useRealTimers();

    expect(first).toBe("/play?round=1000");
    expect(second).not.toBe(first);
  });
});
