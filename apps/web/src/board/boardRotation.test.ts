import { BOARD_SIZE, createGame, type Position } from "@one-way/core";
import { describe, expect, it } from "vitest";

import {
  type BoardRotation,
  getBoardRotation,
  getSeatRotation,
  NO_ROTATION,
} from "./boardRotation";

const LAST_INDEX = BOARD_SIZE - 1;

function rotateClockwise({ x, y }: Position): Position {
  return { x: LAST_INDEX - y, y: x };
}

function rotateCell(position: Position, rotation: BoardRotation): Position {
  const turns = rotation / 90;
  let rotated = position;
  for (let turn = 0; turn < turns; turn += 1) {
    rotated = rotateClockwise(rotated);
  }

  return rotated;
}

describe("getBoardRotation", () => {
  it.each([
    ["top", 0],
    ["left", 90],
    ["bottom", 180],
    ["right", 270],
  ] as const)("turns the board for a goal at the %s", (goal, rotation) => {
    expect(getBoardRotation(goal)).toBe(rotation);
  });
});

describe("getSeatRotation", () => {
  it.each([2, 4] as const)(
    "puts every pawn at the bottom for its own player in a game for %i",
    (playerCount) => {
      const { players } = createGame(playerCount);

      players.forEach((player, seat) => {
        const rotation = getSeatRotation(players, seat);

        expect(rotateCell(player.position, rotation).y).toBe(LAST_INDEX);
      });
    },
  );

  it("does not turn the board for an unknown seat", () => {
    expect(getSeatRotation(createGame(2).players, 5)).toBe(NO_ROTATION);
  });
});
