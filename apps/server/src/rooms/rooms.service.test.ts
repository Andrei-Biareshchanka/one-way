import { describe, expect, it } from "vitest";

import { RoomsService } from "./rooms.service.js";

describe("RoomsService", () => {
  it("starts with no rooms", () => {
    expect(new RoomsService().countRooms()).toBe(0);
  });
});
