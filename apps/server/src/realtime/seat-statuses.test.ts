import { createGame } from "@one-way/core";
import { describe, expect, it } from "vitest";

import type { Room } from "../rooms/room.js";
import { getSeatStatuses } from "./seat-statuses.js";

function makeRoom(playerCount: 2 | 4, joinedCount: number): Room {
  return {
    id: "room",
    code: null,
    game: createGame(playerCount),
    joinedCount,
    seatTokens: Array.from(
      { length: joinedCount },
      (_, seat) => `token-${seat}`,
    ),
  };
}

describe("getSeatStatuses", () => {
  it("marks seats nobody has taken as empty", () => {
    const room = makeRoom(4, 1);

    expect(getSeatStatuses(room, new Set([0]))).toEqual([
      "online",
      "empty",
      "empty",
      "empty",
    ]);
  });

  it("marks a taken seat without a connection as offline", () => {
    const room = makeRoom(2, 2);

    expect(getSeatStatuses(room, new Set([1]))).toEqual(["offline", "online"]);
  });

  it("marks every seat online when everyone is connected", () => {
    const room = makeRoom(4, 4);

    expect(getSeatStatuses(room, new Set([0, 1, 2, 3]))).toEqual([
      "online",
      "online",
      "online",
      "online",
    ]);
  });

  it("does not trust a connection on a seat nobody has taken", () => {
    const room = makeRoom(2, 1);

    expect(getSeatStatuses(room, new Set([0, 1]))).toEqual(["online", "empty"]);
  });
});
