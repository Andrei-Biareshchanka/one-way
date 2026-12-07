import type { Player, Position } from "@one-way/core";

import {
  BACKGROUND,
  CELL_SIZE,
  FRAME,
  getBoardCells,
  toScreenCoordinate,
} from "./boardGeometry";
import { MoveHint } from "./MoveHint";
import { Pawn } from "./Pawn";

const PAWN_COLOR_CLASSES = [
  "fill-player-1",
  "fill-player-2",
  "fill-player-3",
  "fill-player-4",
] as const;

interface BoardProps {
  players: Player[];
  turn: number;
  legalMoves: Position[];
}

export function Board({ players, turn, legalMoves }: BoardProps) {
  return (
    <svg
      viewBox={`${FRAME.start} ${FRAME.start} ${FRAME.size} ${FRAME.size}`}
      role="img"
      aria-label="Game board"
      className="w-[min(90vw,70vh)]"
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
        <MoveHint
          key={`${position.x}-${position.y}`}
          position={position}
          colorClass={PAWN_COLOR_CLASSES[turn] ?? ""}
        />
      ))}
      {players.map((player, index) => (
        <Pawn
          key={player.goal}
          position={player.position}
          colorClass={PAWN_COLOR_CLASSES[index] ?? ""}
        />
      ))}
    </svg>
  );
}
