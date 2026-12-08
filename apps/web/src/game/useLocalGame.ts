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
import { useLayoutEffect, useState } from "react";

export function useLocalGame(playerCount: PlayerCount) {
  const [game, setGame] = useState(() => createGame(playerCount));

  // Next.js hides pages instead of unmounting them, so reset on leave.
  useLayoutEffect(() => () => setGame(createGame(playerCount)), [playerCount]);

  const move = (target: Position) =>
    setGame((current) => applyMove(current, target));
  const buildWall = (wall: Wall) =>
    setGame((current) =>
      getWallError(current, wall) ? current : placeWall(current, wall),
    );
  const restart = () => setGame(createGame(playerCount));

  return {
    game,
    legalMoves: getLegalMoves(game),
    move,
    buildWall,
    restart,
  };
}
