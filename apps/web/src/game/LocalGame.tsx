"use client";

import { Board } from "@/board/Board";

import { GameControls } from "./GameControls";
import { GameStatus } from "./GameStatus";
import { useLocalGame } from "./useLocalGame";

export function LocalGame() {
  const { game, playerCount, legalMoves, move, startGame } = useLocalGame();

  return (
    <>
      <GameStatus turn={game.turn} winner={game.winner} />
      <Board
        players={game.players}
        turn={game.turn}
        winner={game.winner}
        legalMoves={legalMoves}
        onMove={move}
      />
      <GameControls playerCount={playerCount} onStart={startGame} />
    </>
  );
}
