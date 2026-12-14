import {
  getLegalMoves,
  type GameState,
  type PlayerCount,
  type SeatStatus,
  type Position,
  type Wall,
} from "@one-way/core";
import type { ReactNode } from "react";

import { Board } from "@/board/Board";
import type { BoardRotation } from "@/board/boardRotation";
import { GhostWall } from "@/board/GhostWall";
import { PlacedWalls } from "@/board/PlacedWalls";
import { getPlayerStyle } from "@/board/playerStyles";
import { WallZones } from "@/board/WallZones";

import { PlayerBar } from "./PlayerBar";
import { useWallPreview } from "./useWallPreview";
import { WallHint } from "./WallHint";

interface GameScreenProps {
  game: GameState;
  playerCount: PlayerCount;
  canAct: boolean;
  onMove: (target: Position) => void;
  onBuildWall: (wall: Wall) => void;
  footer: ReactNode;
  seatStatuses?: SeatStatus[];
  rotation?: BoardRotation;
}

export function GameScreen({
  game,
  playerCount,
  canAct,
  onMove,
  onBuildWall,
  footer,
  seatStatuses,
  rotation,
}: GameScreenProps) {
  const { canBuild, preview, showPreview, hidePreview } = useWallPreview(game);

  const handleWallSelect = (wall: Wall) => {
    onBuildWall(wall);
    hidePreview();
  };

  return (
    <>
      <PlayerBar
        players={game.players}
        turn={game.turn}
        winner={game.winner}
        playerCount={playerCount}
        seatStatuses={seatStatuses}
      />
      <Board
        players={game.players}
        turn={game.turn}
        winner={game.winner}
        legalMoves={canAct ? getLegalMoves(game) : []}
        onMove={onMove}
        rotation={rotation}
      >
        <PlacedWalls walls={game.walls} />
        {canAct && canBuild && (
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
      {footer}
    </>
  );
}
