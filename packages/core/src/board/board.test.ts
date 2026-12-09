import { describe, expect, it } from "vitest";

import { isInsideBoard } from "./board.js";

describe("isInsideBoard", () => {
  it.each([
    { x: 0, y: 0 },
    { x: 8, y: 0 },
    { x: 0, y: 8 },
    { x: 8, y: 8 },
    { x: 4, y: 4 },
  ])("accepts ($x, $y)", (position) => {
    expect(isInsideBoard(position)).toBe(true);
  });

  it.each([
    { x: -1, y: 4 },
    { x: 9, y: 4 },
    { x: 4, y: -1 },
    { x: 4, y: 9 },
  ])("rejects ($x, $y)", (position) => {
    expect(isInsideBoard(position)).toBe(false);
  });
});
