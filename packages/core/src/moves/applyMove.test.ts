import { describe, expect, it } from "vitest";

import { applyMove } from "./applyMove.js";
import type { Position } from "../board/board.js";
import { createGame, type GameState, type PlayerCount } from "../game/game.js";
import { getLegalMoves } from "./moves.js";

function createGameAt(
  playerCount: PlayerCount,
  turn: number,
  position: Position,
): GameState {
  const game = createGame(playerCount);
  const players = game.players.map((player, index) =>
    index === turn ? { ...player, position } : player,
  );
  return { ...game, players, turn };
}

describe("applyMove", () => {
  it("moves the pawn of the current player", () => {
    const next = applyMove(createGame(2), { x: 4, y: 7 });

    expect(next.players[0]?.position).toEqual({ x: 4, y: 7 });
    expect(next.players[1]?.position).toEqual({ x: 4, y: 0 });
  });

  it("does not change the previous state", () => {
    const game = createGame(2);

    applyMove(game, { x: 4, y: 7 });

    expect(game).toEqual(createGame(2));
  });

  it("passes the turn to the next player", () => {
    expect(applyMove(createGame(4), { x: 4, y: 7 }).turn).toBe(1);
  });

  it("returns the turn to the first player after the last one", () => {
    const game = { ...createGame(2), turn: 1 };

    expect(applyMove(game, { x: 4, y: 1 }).turn).toBe(0);
  });

  it("rejects a move that is not legal", () => {
    expect(() => applyMove(createGame(2), { x: 4, y: 6 })).toThrow(
      "Illegal move",
    );
  });

  it.each([
    { goal: "top", turn: 0, from: { x: 2, y: 1 }, to: { x: 2, y: 0 } },
    { goal: "right", turn: 1, from: { x: 7, y: 2 }, to: { x: 8, y: 2 } },
    { goal: "bottom", turn: 2, from: { x: 6, y: 7 }, to: { x: 6, y: 8 } },
    { goal: "left", turn: 3, from: { x: 1, y: 6 }, to: { x: 0, y: 6 } },
  ])("declares a winner on the $goal side", ({ turn, from, to }) => {
    const next = applyMove(createGameAt(4, turn, from), to);

    expect(next.winner).toBe(turn);
  });

  it.each([
    { jump: "straight", opponent: { x: 4, y: 1 }, to: { x: 4, y: 0 } },
    { jump: "sideways", opponent: { x: 4, y: 0 }, to: { x: 3, y: 0 } },
  ])("declares a winner after a $jump jump", ({ opponent, to }) => {
    const from = { x: 4, y: opponent.y + 1 };
    const game = createGameAt(2, 0, from);
    const players = game.players.map((player, index) =>
      index === 1 ? { ...player, position: opponent } : player,
    );

    const next = applyMove({ ...game, players }, to);

    expect(next.winner).toBe(0);
  });

  it("allows no moves after the game is won", () => {
    const game = createGameAt(2, 0, { x: 2, y: 1 });

    const finished = applyMove(game, { x: 2, y: 0 });

    expect(getLegalMoves(finished)).toEqual([]);
  });
});
