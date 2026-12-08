import { describe, expect, it } from "vitest";

import { createGame } from "./game.js";

describe("createGame", () => {
  it("places two players on opposite sides with 10 walls each", () => {
    expect(createGame(2).players).toEqual([
      { position: { x: 4, y: 8 }, goal: "top", wallsLeft: 10 },
      { position: { x: 4, y: 0 }, goal: "bottom", wallsLeft: 10 },
    ]);
  });

  it("places four players clockwise with 5 walls each", () => {
    expect(createGame(4).players).toEqual([
      { position: { x: 4, y: 8 }, goal: "top", wallsLeft: 5 },
      { position: { x: 0, y: 4 }, goal: "right", wallsLeft: 5 },
      { position: { x: 4, y: 0 }, goal: "bottom", wallsLeft: 5 },
      { position: { x: 8, y: 4 }, goal: "left", wallsLeft: 5 },
    ]);
  });

  it("starts with the first player and no winner", () => {
    expect(createGame(2)).toMatchObject({ turn: 0, winner: null });
  });

  it("starts without walls on the board", () => {
    expect(createGame(2).walls).toEqual([]);
  });

  it("does not share objects between games", () => {
    const changedGame = createGame(2);
    for (const player of changedGame.players) {
      player.position.x = 0;
      player.wallsLeft = 0;
    }

    expect(createGame(2).players[0]).toEqual({
      position: { x: 4, y: 8 },
      goal: "top",
      wallsLeft: 10,
    });
  });
});
