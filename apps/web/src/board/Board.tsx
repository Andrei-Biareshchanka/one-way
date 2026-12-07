import type { Player, Position } from "@one-way/core";

import {
  BACKGROUND,
  CELL_SIZE,
  FRAME,
  getBoardCells,
  toScreenCoordinate,
} from "./boardGeometry";
import { MoveTarget } from "./MoveTarget";
import { Pawn } from "./Pawn";
import { getPlayerStyle } from "./playerStyles";

interface BoardProps {
  players: Player[];
  turn: number;
  legalMoves: Position[];
  onMove: (target: Position) => void;
}

export function Board({ players, turn, legalMoves, onMove }: BoardProps) {
  return (
    <svg
      viewBox={`${FRAME.start} ${FRAME.start} ${FRAME.size} ${FRAME.size}`}
      role="group"
      aria-label="Game board"
      className="w-[min(90vw,65vh)]"
    >
      <rect
        x={FRAME.start}
        y={FRAME.start}
        width={FRAME.size}
        height={FRAME.size}
        rx={4}
        className="fill-board-frame"
      />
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
      {legalMoves.map((position) => (
        <MoveTarget
          key={`${position.x}-${position.y}`}
          position={position}
          colorClass={getPlayerStyle(turn).fillClass}
          onSelect={onMove}
        />
      ))}
      {players.map((player, index) => (
        <Pawn
          key={player.goal}
          position={player.position}
          colorClass={getPlayerStyle(index).fillClass}
        />
      ))}
    </svg>
  );
}
