import { getWallError, type GameState, type Wall } from "@one-way/core";
import { useState } from "react";

export function useWallPreview(game: GameState) {
  const [wall, setWall] = useState<Wall | null>(null);
  const hasWalls = Boolean(game.players[game.turn]?.wallsLeft);
  const canBuild = game.winner === null && hasWalls;
  const preview =
    canBuild && wall ? { wall, error: getWallError(game, wall) } : null;

  return {
    canBuild,
    preview,
    showPreview: setWall,
    hidePreview: () => setWall(null),
  };
}
