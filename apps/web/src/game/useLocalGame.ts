import {
  applyMove,
  createGame,
  getLegalMoves,
  getWallError,
  placeWall,
  type PlayerCount,
  type Position,
  type Wall,
} from "@one-way/core";
import { useState } from "react";

const DEFAULT_PLAYER_COUNT: PlayerCount = 2;

export function useLocalGame() {
  const [game, setGame] = useState(() => createGame(DEFAULT_PLAYER_COUNT));
  const playerCount: PlayerCount = game.players.length === 4 ? 4 : 2;

  const move = (target: Position) =>
    setGame((current) => applyMove(current, target));
  const buildWall = (wall: Wall) =>
    setGame((current) =>
      getWallError(current, wall) ? current : placeWall(current, wall),
    );
  const startGame = (count: PlayerCount) => setGame(createGame(count));

  return {
    game,
    playerCount,
    legalMoves: getLegalMoves(game),
    move,
    buildWall,
    startGame,
  };
}
