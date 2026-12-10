import { describe, expect, it } from "vitest";

import {
  findSeatToken,
  forgetSeatToken,
  saveSeatToken,
  type SeatStore,
} from "./seatStorage";

function createMemoryStore(): SeatStore {
  const values = new Map<string, string>();

  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

describe("seatStorage", () => {
  it("finds a saved token by room", () => {
    const store = createMemoryStore();

    saveSeatToken(store, "123456", "token-a");

    expect(findSeatToken(store, "123456")).toBe("token-a");
  });

  it("finds nothing for another room", () => {
    const store = createMemoryStore();

    saveSeatToken(store, "123456", "token-a");

    expect(findSeatToken(store, "654321")).toBeNull();
  });

  it("keeps the newest token of a room", () => {
    const store = createMemoryStore();

    saveSeatToken(store, "123456", "token-a");
    saveSeatToken(store, "123456", "token-b");

    expect(findSeatToken(store, "123456")).toBe("token-b");
  });

  it("forgets the token of a room", () => {
    const store = createMemoryStore();
    saveSeatToken(store, "123456", "token-a");

    forgetSeatToken(store, "123456");

    expect(findSeatToken(store, "123456")).toBeNull();
  });
});
