import { createGame } from "@one-way/core";
import { describe, expect, it } from "vitest";

import { parseServerMessage } from "./parseServerMessage";

const ROOM_STATE = {
  event: "roomState",
  data: {
    roomId: "k3x9a0d7qm2zt8vb",
    roomCode: "123456",
    seat: 0,
    playerToken: "token-0",
    joinedCount: 1,
    seats: ["online", "empty"],
    game: createGame(2),
  },
};

describe("parseServerMessage", () => {
  it("accepts a room state", () => {
    expect(parseServerMessage(JSON.stringify(ROOM_STATE))).toEqual(ROOM_STATE);
  });

  it("accepts a room that is full and has no code", () => {
    const fullRoom = {
      ...ROOM_STATE,
      data: { ...ROOM_STATE.data, roomCode: null },
    };

    expect(parseServerMessage(JSON.stringify(fullRoom))).toEqual(fullRoom);
  });

  it("accepts the start of a search", () => {
    const searching = { event: "searching", data: { playerCount: 2 } };

    expect(parseServerMessage(JSON.stringify(searching))).toEqual(searching);
  });

  it("accepts an error", () => {
    const error = { event: "error", data: { code: "room-full" } };

    expect(parseServerMessage(JSON.stringify(error))).toEqual(error);
  });

  it.each([
    { name: "text that is not JSON", input: "hello" },
    { name: "a value that is not text", input: new ArrayBuffer(8) },
    { name: "JSON null", input: "null" },
    { name: "an unknown event", input: '{"event":"fly","data":{}}' },
    {
      name: "a search without a player count",
      input: '{"event":"searching","data":{}}',
    },
    { name: "an error without a code", input: '{"event":"error","data":{}}' },
    {
      name: "a room state without seat statuses",
      input:
        '{"event":"roomState","data":{"roomId":"1","seat":0,"joinedCount":1,"game":{"players":[]}}}',
    },
    {
      name: "a room state without a room code",
      input: JSON.stringify({
        ...ROOM_STATE,
        data: { ...ROOM_STATE.data, roomCode: undefined },
      }),
    },
    {
      name: "a room state without a game",
      input:
        '{"event":"roomState","data":{"roomId":"1","seat":0,"joinedCount":1}}',
    },
  ])("rejects $name", ({ input }) => {
    expect(parseServerMessage(input)).toBeNull();
  });
});
