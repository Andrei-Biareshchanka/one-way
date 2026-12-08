"use client";

import type { PlayerCount, Wall } from "@one-way/core";

import { Board } from "@/board/Board";
import { GhostWall } from "@/board/GhostWall";
import { PlacedWalls } from "@/board/PlacedWalls";
import { getPlayerStyle } from "@/board/playerStyles";
import { WallZones } from "@/board/WallZones";

import { GameOverActions } from "./GameOverActions";
import { LeaveGamePopover } from "./LeaveGamePopover";
import { PlayerBar } from "./PlayerBar";
import { useLocalGame } from "./useLocalGame";
import { useWallPreview } from "./useWallPreview";
import { WallHint } from "./WallHint";

interface LocalGameProps {
  playerCount: PlayerCount;
}

export function LocalGame({ playerCount }: LocalGameProps) {
  const { game, legalMoves, move, buildWall, restart } =
    useLocalGame(playerCount);
  const { canBuild, preview, showPreview, hidePreview } = useWallPreview(game);

  const handleWallSelect = (wall: Wall) => {
    buildWall(wall);
    hidePreview();
  };

  return (
    <>
      <PlayerBar
        players={game.players}
        turn={game.turn}
        winner={game.winner}
        playerCount={playerCount}
      />
      <Board
        players={game.players}
        turn={game.turn}
        winner={game.winner}
        legalMoves={legalMoves}
        onMove={move}
      >
        <PlacedWalls walls={game.walls} />
        {canBuild && (
          <WallZones
            onEnter={showPreview}
            onLeave={hidePreview}
            onSelect={handleWallSelect}
          />
        )}
        {preview && (
          <GhostWall
            wall={preview.wall}
            isAllowed={preview.error === null}
            colorClass={getPlayerStyle(game.turn).fillClass}
          />
        )}
      </Board>
      <WallHint error={preview?.error ?? null} />
      {game.winner === null ? (
        <LeaveGamePopover />
      ) : (
        <GameOverActions onPlayAgain={restart} />
      )}
    </>
  );
}
