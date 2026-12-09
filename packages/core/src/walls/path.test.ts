import { describe, expect, it } from "vitest";

import { hasPathToGoal } from "./path.js";
import type { Wall } from "./walls.js";

const corner = { x: 0, y: 0 };
const rightOfCorner: Wall = { x: 0, y: 0, direction: "vertical" };
const underCorner: Wall = { x: 0, y: 1, direction: "horizontal" };

describe("hasPathToGoal", () => {
  it("finds a path on an empty board", () => {
    expect(hasPathToGoal(corner, "bottom", [])).toBe(true);
  });

  it("finds a long way around walls", () => {
    const walls: Wall[] = [0, 2, 4, 6].map((x) => ({
      x,
      y: 3,
      direction: "horizontal",
    }));

    expect(hasPathToGoal(corner, "bottom", walls)).toBe(true);
  });

  it("finds no path out of a closed area", () => {
    const walls = [rightOfCorner, underCorner];

    expect(hasPathToGoal(corner, "bottom", walls)).toBe(false);
  });
});
