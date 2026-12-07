import {
  CELL_SIZE,
  FRAME,
  BACKGROUND,
  getBoardCells,
  toScreenCoordinate,
} from "./boardGeometry";

export function Board() {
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
    </svg>
  );
}
