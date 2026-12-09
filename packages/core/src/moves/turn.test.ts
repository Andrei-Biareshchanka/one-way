import { describe, expect, it } from "vitest";

import { applyMove } from "./applyMove.js";
import { createGame, type GameState } from "../game/game.js";

const POSITIONS = [
  { x: 4, y: 8 },
  { x: 0, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: 2 },
];

function createGameWithStuckSecondPlayer(wallsLeft: number): GameState {
  const game = createGame(4);
  const players = game.players.map((player, index) => ({
    ...player,
    position: POSITIONS[index] ?? player.position,
    wallsLeft: index === 1 ? wallsLeft : player.wallsLeft,
  }));

  return {
    ...game,
    players,
    walls: [{ x: 0, y: 0, direction: "vertical", owner: 0 }],
  };
}

describe("turn order", () => {
  it("skips a player who cannot move and has no walls", () => {
    const game = createGameWithStuckSecondPlayer(0);

    expect(applyMove(game, { x: 4, y: 7 }).turn).toBe(2);
  });

  it("keeps the turn of a stuck player who still has walls", () => {
    const game = createGameWithStuckSecondPlayer(1);

    expect(applyMove(game, { x: 4, y: 7 }).turn).toBe(1);
  });
});
