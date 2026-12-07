import {
  applyMove,
  createGame,
  getLegalMoves,
  type PlayerCount,
  type Position,
} from "@one-way/core";
import { useState } from "react";

const DEFAULT_PLAYER_COUNT: PlayerCount = 2;

export function useLocalGame() {
  const [game, setGame] = useState(() => createGame(DEFAULT_PLAYER_COUNT));
  const playerCount: PlayerCount = game.players.length === 4 ? 4 : 2;

  const move = (target: Position) =>
    setGame((current) => applyMove(current, target));
  const startGame = (count: PlayerCount) => setGame(createGame(count));

  return {
    game,
    playerCount,
    legalMoves: getLegalMoves(game),
    move,
    startGame,
  };
}
