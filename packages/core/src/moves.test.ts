import { describe, expect, it } from "vitest";

import type { Position } from "./board.js";
import { createGame, type GameState } from "./game.js";
import { getLegalMoves } from "./moves.js";

function listMoves(state: GameState): string[] {
  return getLegalMoves(state)
    .map(({ x, y }) => `${x},${y}`)
    .sort();
}

function createGameWithPawns(...positions: Position[]): GameState {
  const game = createGame(2);
  game.players.forEach((player, index) => {
    player.position = positions[index] ?? player.position;
  });
  return game;
}

describe("getLegalMoves", () => {
  it("offers three steps from the starting position", () => {
    expect(listMoves(createGame(2))).toEqual(["3,8", "4,7", "5,8"]);
  });

  it("offers four steps in the middle of the board", () => {
    const game = createGameWithPawns({ x: 4, y: 4 });

    expect(listMoves(game)).toEqual(["3,4", "4,3", "4,5", "5,4"]);
  });

  it("offers two steps in a corner", () => {
    const game = createGameWithPawns({ x: 0, y: 0 });

    expect(listMoves(game)).toEqual(["0,1", "1,0"]);
  });

  it("skips a cell taken by another pawn", () => {
    const game = createGameWithPawns({ x: 4, y: 8 }, { x: 4, y: 7 });

    expect(listMoves(game)).toEqual(["3,8", "5,8"]);
  });

  it("offers moves for the player whose turn it is", () => {
    const game = { ...createGame(2), turn: 1 };

    expect(listMoves(game)).toEqual(["3,0", "4,1", "5,0"]);
  });

  it("does not change the game state", () => {
    const game = createGame(2);

    getLegalMoves(game);

    expect(game).toEqual(createGame(2));
  });
});
