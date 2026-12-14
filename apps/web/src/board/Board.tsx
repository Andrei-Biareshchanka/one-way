import type { Player, Position } from "@one-way/core";
import type { ReactNode } from "react";

import {
  BACKGROUND,
  BOARD_CENTER,
  CELL_SIZE,
  FRAME,
  getBoardCells,
  toScreenCoordinate,
} from "./boardGeometry";
import { type BoardRotation, NO_ROTATION } from "./boardRotation";
import { GoalSide } from "./GoalSide";
import { MoveTarget } from "./MoveTarget";
import { Pawn } from "./Pawn";
import { getPlayerStyle } from "./playerStyles";
import { WinnerCell } from "./WinnerCell";

interface BoardProps {
  players: Player[];
  turn: number;
  winner: number | null;
  legalMoves: Position[];
  onMove: (target: Position) => void;
  children: ReactNode;
  rotation?: BoardRotation;
}

export function Board({
  players,
  turn,
  winner,
  legalMoves,
  onMove,
  children,
  rotation = NO_ROTATION,
}: BoardProps) {
  const winningPlayer = winner === null ? undefined : players[winner];

  return (
    <svg
      viewBox={`${FRAME.start} ${FRAME.start} ${FRAME.size} ${FRAME.size}`}
      role="group"
      aria-label="Game board"
      className="w-[min(90vw,65vh)]"
    >
      <g transform={`rotate(${rotation} ${BOARD_CENTER} ${BOARD_CENTER})`}>
        <rect
          x={FRAME.start}
          y={FRAME.start}
          width={FRAME.size}
          height={FRAME.size}
          rx={4}
          className="fill-board-frame"
        />
        {players.map((player, index) => (
          <GoalSide
            key={player.goal}
            side={player.goal}
            colorClass={getPlayerStyle(index).fillClass}
            isWinner={index === winner}
          />
        ))}
        <rect
          x={BACKGROUND.start}
          y={BACKGROUND.start}
          width={BACKGROUND.size}
          height={BACKGROUND.size}
          rx={2}
          className="fill-board"
        />
        {getBoardCells().map(({ x, y }) => (
          <rect
            key={`${x}-${y}`}
            x={toScreenCoordinate(x)}
            y={toScreenCoordinate(y)}
            width={CELL_SIZE}
            height={CELL_SIZE}
            rx={1}
            className="fill-cell"
          />
        ))}
        {winner !== null && winningPlayer && (
          <WinnerCell
            position={winningPlayer.position}
            fillClass={getPlayerStyle(winner).fillClass}
            strokeClass={getPlayerStyle(winner).strokeClass}
          />
        )}
        {legalMoves.map((position) => (
          <MoveTarget
            key={`${position.x}-${position.y}`}
            position={position}
            colorClass={getPlayerStyle(turn).fillClass}
            onSelect={onMove}
          />
        ))}
        {children}
        {players.map((player, index) => (
          <Pawn
            key={player.goal}
            position={player.position}
            colorClass={getPlayerStyle(index).fillClass}
          />
        ))}
      </g>
    </svg>
  );
}
