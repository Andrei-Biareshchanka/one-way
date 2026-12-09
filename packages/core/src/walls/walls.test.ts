import { describe, expect, it } from "vitest";

import type { Position } from "../board/board.js";
import { isBlocked, type Wall } from "./walls.js";

interface Passage {
  from: Position;
  to: Position;
}

const horizontal: Wall = { x: 3, y: 3, direction: "horizontal" };
const vertical: Wall = { x: 3, y: 3, direction: "vertical" };

describe("isBlocked", () => {
  it.each<Passage & { wall: Wall }>([
    { wall: horizontal, from: { x: 3, y: 3 }, to: { x: 3, y: 4 } },
    { wall: horizontal, from: { x: 4, y: 3 }, to: { x: 4, y: 4 } },
    { wall: vertical, from: { x: 3, y: 3 }, to: { x: 4, y: 3 } },
    { wall: vertical, from: { x: 3, y: 4 }, to: { x: 4, y: 4 } },
  ])(
    "closes both passages of a $wall.direction wall in both ways",
    ({ wall, from, to }) => {
      expect(isBlocked(from, to, [wall])).toBe(true);
      expect(isBlocked(to, from, [wall])).toBe(true);
    },
  );

  it.each<Passage & { wall: Wall }>([
    { wall: horizontal, from: { x: 2, y: 3 }, to: { x: 2, y: 4 } },
    { wall: horizontal, from: { x: 5, y: 3 }, to: { x: 5, y: 4 } },
    { wall: horizontal, from: { x: 3, y: 3 }, to: { x: 4, y: 3 } },
    { wall: vertical, from: { x: 3, y: 2 }, to: { x: 4, y: 2 } },
    { wall: vertical, from: { x: 3, y: 5 }, to: { x: 4, y: 5 } },
    { wall: vertical, from: { x: 3, y: 3 }, to: { x: 3, y: 4 } },
  ])(
    "leaves other passages open near a $wall.direction wall",
    ({ wall, from, to }) => {
      expect(isBlocked(from, to, [wall])).toBe(false);
    },
  );
});
