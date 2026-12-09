"use client";

import type { PlayerCount } from "@one-way/core";

import { GameOverActions } from "./GameOverActions";
import { GameScreen } from "./GameScreen";
import { LeaveGamePopover } from "./LeaveGamePopover";
import { useLocalGame } from "./useLocalGame";

interface LocalGameProps {
  playerCount: PlayerCount;
}

export function LocalGame({ playerCount }: LocalGameProps) {
  const { game, move, buildWall, restart } = useLocalGame(playerCount);

  return (
    <GameScreen
      game={game}
      playerCount={playerCount}
      canAct
      onMove={move}
      onBuildWall={buildWall}
      footer={
        game.winner === null ? (
          <LeaveGamePopover />
        ) : (
          <GameOverActions onPlayAgain={restart} />
        )
      }
    />
  );
}
