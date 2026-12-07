import { describe, expect, it } from "vitest";

import { BOARD_SIZE } from "./index.js";

describe("core scaffold", () => {
  it("exposes the board size", () => {
    expect(BOARD_SIZE).toBe(9);
  });
});
