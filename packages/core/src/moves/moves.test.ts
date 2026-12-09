import { describe, expect, it } from "vitest";

import type { Position } from "../board/board.js";
import { createGame, type GameState } from "../game/game.js";
import { getLegalMoves } from "./moves.js";
import type { Wall } from "../walls/walls.js";

function listMoves(state: GameState): string[] {
  return getLegalMoves(state)
    .map(({ x, y }) => `${x},${y}`)
    .sort();
}

function createGameWithPawns(...positions: Position[]): GameState {
  const game = createGame(positions.length > 2 ? 4 : 2);
  game.players.forEach((player, index) => {
    player.position = positions[index] ?? player.position;
  });
  return game;
}

function addWalls(game: GameState, ...walls: Wall[]): GameState {
  return { ...game, walls: walls.map((wall) => ({ ...wall, owner: 0 })) };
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

  it("jumps straight over an adjacent pawn", () => {
    const game = createGameWithPawns({ x: 4, y: 4 }, { x: 4, y: 3 });

    expect(listMoves(game)).toEqual(["3,4", "4,2", "4,5", "5,4"]);
  });

  it("jumps sideways when the board ends behind the pawn", () => {
    const game = createGameWithPawns({ x: 4, y: 1 }, { x: 4, y: 0 });

    expect(listMoves(game)).toEqual(["3,0", "3,1", "4,2", "5,0", "5,1"]);
  });

  it("jumps sideways instead of over two pawns in a row", () => {
    const game = createGameWithPawns(
      { x: 4, y: 4 },
      { x: 4, y: 3 },
      { x: 4, y: 2 },
    );

    expect(listMoves(game)).toEqual(["3,3", "3,4", "4,5", "5,3", "5,4"]);
  });

  it("skips a sideways cell taken by another pawn", () => {
    const game = createGameWithPawns(
      { x: 4, y: 4 },
      { x: 4, y: 3 },
      { x: 4, y: 2 },
      { x: 3, y: 3 },
    );

    expect(listMoves(game)).not.toContain("3,3");
    expect(listMoves(game)).toContain("5,3");
  });

  it("lists a cell reachable around two pawns only once", () => {
    const game = createGameWithPawns(
      { x: 1, y: 4 },
      { x: 1, y: 3 },
      { x: 1, y: 2 },
      { x: 0, y: 4 },
    );

    const cornerMoves = listMoves(game).filter((move) => move === "0,3");

    expect(cornerMoves).toHaveLength(1);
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

  describe("with walls", () => {
    const pawn = { x: 4, y: 4 };
    const opponent = { x: 4, y: 3 };
    const wallBeforePawn: Wall = { x: 4, y: 3, direction: "horizontal" };
    const wallBehindOpponent: Wall = { x: 4, y: 2, direction: "horizontal" };

    it("does not step through a wall", () => {
      const game = addWalls(createGameWithPawns(pawn), wallBeforePawn);

      expect(listMoves(game)).toEqual(["3,4", "4,5", "5,4"]);
    });

    it("does not jump a pawn that stands behind a wall", () => {
      const game = addWalls(
        createGameWithPawns(pawn, opponent),
        wallBeforePawn,
      );

      expect(listMoves(game)).toEqual(["3,4", "4,5", "5,4"]);
    });

    it("jumps sideways when a wall stands behind the pawn", () => {
      const game = addWalls(
        createGameWithPawns(pawn, opponent),
        wallBehindOpponent,
      );

      expect(listMoves(game)).toEqual(["3,3", "3,4", "4,5", "5,3", "5,4"]);
    });

    it("does not jump sideways through a wall", () => {
      const game = addWalls(
        createGameWithPawns(pawn, opponent),
        wallBehindOpponent,
        { x: 3, y: 2, direction: "vertical" },
      );

      expect(listMoves(game)).toEqual(["3,4", "4,5", "5,3", "5,4"]);
    });
  });
});
