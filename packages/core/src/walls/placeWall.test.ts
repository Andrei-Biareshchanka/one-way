import { describe, expect, it } from "vitest";

import { createGame, type GameState } from "../game/game.js";
import { getWallError, placeWall } from "./placeWall.js";
import type { Wall } from "./walls.js";

const wall: Wall = { x: 3, y: 3, direction: "horizontal" };

function createGameWithWall(placed: Wall): GameState {
  return { ...createGame(2), walls: [{ ...placed, owner: 1 }] };
}

describe("placeWall", () => {
  it("adds the wall with its owner", () => {
    expect(placeWall(createGame(2), wall).walls).toEqual([
      { ...wall, owner: 0 },
    ]);
  });

  it("takes one wall from the current player only", () => {
    const next = placeWall(createGame(2), wall);

    expect(next.players.map(({ wallsLeft }) => wallsLeft)).toEqual([9, 10]);
  });

  it("passes the turn to the next player", () => {
    expect(placeWall(createGame(2), wall).turn).toBe(1);
  });

  it("does not change the previous state", () => {
    const game = createGame(2);

    placeWall(game, wall);

    expect(game).toEqual(createGame(2));
  });

  it("rejects a wall that is not allowed", () => {
    expect(() => placeWall(createGameWithWall(wall), wall)).toThrow(
      "Illegal wall: overlap",
    );
  });
});

describe("getWallError", () => {
  it.each<Wall>([
    { x: 0, y: 0, direction: "horizontal" },
    { x: 7, y: 7, direction: "vertical" },
  ])("allows a wall in the corner at ($x, $y)", (target) => {
    expect(getWallError(createGame(2), target)).toBeNull();
  });

  it.each([
    { x: -1, y: 0 },
    { x: 0, y: -1 },
    { x: 8, y: 0 },
    { x: 0, y: 8 },
    { x: 1.5, y: 0 },
  ])("rejects a wall outside the board at ($x, $y)", (point) => {
    const target: Wall = { ...point, direction: "horizontal" };

    expect(getWallError(createGame(2), target)).toBe("outside");
  });

  it("rejects a wall when the player has none left", () => {
    const game = createGame(2);
    const players = game.players.map((player) => ({
      ...player,
      wallsLeft: 0,
    }));

    expect(getWallError({ ...game, players }, wall)).toBe("no-walls-left");
  });

  it.each([
    { whose: "an opponent", turn: 0 },
    { whose: "the current player", turn: 1 },
  ])("rejects a wall that closes the path of $whose", ({ turn }) => {
    const game = createGameWithWall({ x: 0, y: 0, direction: "vertical" });
    const players = game.players.map((player, index) =>
      index === 1 ? { ...player, position: { x: 0, y: 0 } } : player,
    );
    const closing: Wall = { x: 0, y: 1, direction: "horizontal" };

    expect(getWallError({ ...game, players, turn }, closing)).toBe(
      "blocks-path",
    );
  });

  it("rejects a wall after the game is won", () => {
    const game = { ...createGame(2), winner: 0 };

    expect(getWallError(game, wall)).toBe("game-over");
  });

  it.each<{ name: string; placed: Wall; target: Wall }>([
    { name: "same place", placed: wall, target: wall },
    {
      name: "cross",
      placed: wall,
      target: { x: 3, y: 3, direction: "vertical" },
    },
    {
      name: "half over a horizontal wall",
      placed: wall,
      target: { x: 4, y: 3, direction: "horizontal" },
    },
    {
      name: "half over a vertical wall",
      placed: { x: 3, y: 3, direction: "vertical" },
      target: { x: 3, y: 2, direction: "vertical" },
    },
  ])("rejects an overlap: $name", ({ placed, target }) => {
    expect(getWallError(createGameWithWall(placed), target)).toBe("overlap");
  });

  it.each<{ name: string; target: Wall }>([
    { name: "end to end", target: { x: 5, y: 3, direction: "horizontal" } },
    { name: "parallel", target: { x: 3, y: 4, direction: "horizontal" } },
    { name: "T shape", target: { x: 4, y: 3, direction: "vertical" } },
  ])("allows walls that only touch: $name", ({ target }) => {
    expect(getWallError(createGameWithWall(wall), target)).toBeNull();
  });
});
