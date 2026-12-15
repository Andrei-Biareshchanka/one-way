import { describe, expect, it } from "vitest";

import { parseClientMessage } from "./protocol.js";

const ROOM_CODE = "048213";
const ROOM_ID = "k3x9a0d7qm2zt8vb";

const VALID_MESSAGES = [
  { event: "createRoom", data: { playerCount: 2 } },
  { event: "createRoom", data: { playerCount: 4 } },
  { event: "findGame", data: { playerCount: 2 } },
  { event: "joinRoom", data: { roomId: ROOM_CODE } },
  { event: "joinRoom", data: { roomId: ROOM_ID } },
  {
    event: "rejoinRoom",
    data: {
      roomId: ROOM_ID,
      playerToken: "3f2b8c1e-5a47-4d0e-9c1a-7b6d2e4f8a10",
    },
  },
  { event: "move", data: { x: 4, y: 7 } },
  { event: "placeWall", data: { x: 3, y: 3, direction: "horizontal" } },
  { event: "placeWall", data: { x: 0, y: 7, direction: "vertical" } },
];

const INVALID_INPUTS = [
  { name: "null", input: null },
  { name: "undefined", input: undefined },
  { name: "a number", input: 5 },
  { name: "a string", input: '{"event":"move"}' },
  { name: "an array", input: [] },
  { name: "an empty object", input: {} },
  { name: "an unknown event", input: { event: "fly", data: {} } },
  { name: "an inherited property as event", input: { event: "toString" } },
  { name: "a missing data", input: { event: "move" } },
  { name: "a missing event", input: { data: { x: 1, y: 1 } } },
  { name: "data that is not an object", input: { event: "move", data: 5 } },
  {
    name: "an extra field in the message",
    input: { event: "move", data: { x: 1, y: 1 }, token: "secret" },
  },
  {
    name: "an extra field in the data",
    input: { event: "move", data: { x: 1, y: 1, z: 1 } },
  },
  {
    name: "a player count that is not 2 or 4",
    input: { event: "createRoom", data: { playerCount: 3 } },
  },
  {
    name: "a player count as text",
    input: { event: "createRoom", data: { playerCount: "2" } },
  },
  {
    name: "a search without a player count",
    input: { event: "findGame", data: {} },
  },
  {
    name: "a search for 3 players",
    input: { event: "findGame", data: { playerCount: 3 } },
  },
  {
    name: "a rejoin without a token",
    input: { event: "rejoinRoom", data: { roomId: ROOM_ID } },
  },
  {
    name: "a rejoin with an empty token",
    input: { event: "rejoinRoom", data: { roomId: ROOM_ID, playerToken: "" } },
  },
  {
    name: "a rejoin with a token that is too long",
    input: {
      event: "rejoinRoom",
      data: { roomId: ROOM_ID, playerToken: "a".repeat(65) },
    },
  },
  {
    name: "a rejoin with a room code instead of a room id",
    input: {
      event: "rejoinRoom",
      data: { roomId: ROOM_CODE, playerToken: "token" },
    },
  },
  {
    name: "a room id that is too short",
    input: { event: "joinRoom", data: { roomId: ROOM_ID.slice(1) } },
  },
  {
    name: "a room id with capital letters",
    input: { event: "joinRoom", data: { roomId: ROOM_ID.toUpperCase() } },
  },
  {
    name: "a room id with symbols",
    input: { event: "joinRoom", data: { roomId: "k3x9a0d7qm2zt8v-" } },
  },
  {
    name: "an empty room id",
    input: { event: "joinRoom", data: { roomId: "" } },
  },
  {
    name: "a room code that is too short",
    input: { event: "joinRoom", data: { roomId: "12345" } },
  },
  {
    name: "a room code that is too long",
    input: { event: "joinRoom", data: { roomId: "1234567" } },
  },
  {
    name: "a room code with letters",
    input: { event: "joinRoom", data: { roomId: "12a456" } },
  },
  {
    name: "a room code with a line break at the end",
    input: { event: "joinRoom", data: { roomId: "123456\n" } },
  },
  {
    name: "a room id that is a number",
    input: { event: "joinRoom", data: { roomId: 123 } },
  },
  {
    name: "a coordinate as text",
    input: { event: "move", data: { x: "4", y: 7 } },
  },
  {
    name: "a fractional coordinate",
    input: { event: "move", data: { x: 1.5, y: 7 } },
  },
  {
    name: "a coordinate that is NaN",
    input: { event: "move", data: { x: NaN, y: 7 } },
  },
  {
    name: "a coordinate that is infinite",
    input: { event: "move", data: { x: Infinity, y: 7 } },
  },
  { name: "a missing coordinate", input: { event: "move", data: { x: 1 } } },
  {
    name: "a wall without a direction",
    input: { event: "placeWall", data: { x: 3, y: 3 } },
  },
  {
    name: "a wall with an unknown direction",
    input: { event: "placeWall", data: { x: 3, y: 3, direction: "diagonal" } },
  },
];

describe("parseClientMessage", () => {
  it.each(VALID_MESSAGES)("accepts $event with $data", (message) => {
    expect(parseClientMessage(message)).toEqual(message);
  });

  it.each(INVALID_INPUTS)("rejects $name", ({ input }) => {
    expect(parseClientMessage(input)).toBeNull();
  });

  it("does not change the input", () => {
    const message = { event: "move", data: { x: 4, y: 7 } };

    parseClientMessage(message);

    expect(message).toEqual({ event: "move", data: { x: 4, y: 7 } });
  });
});
