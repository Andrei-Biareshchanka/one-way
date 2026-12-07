import { BOARD_SIZE, type Position, type Side } from "@one-way/core";

export const CELL_SIZE = 10;
export const GAP_SIZE = 2;
export const PAWN_RADIUS = 3.8;
export const MOVE_HINT_RADIUS = 1.5;
const BOARD_VIEW_SIZE = BOARD_SIZE * CELL_SIZE + (BOARD_SIZE - 1) * GAP_SIZE;

const BOARD_PADDING = 1;
const FRAME_WIDTH = 2;
const BOARD_MARGIN = BOARD_PADDING + FRAME_WIDTH;

export const BACKGROUND = {
  start: -BOARD_PADDING,
  size: BOARD_VIEW_SIZE + 2 * BOARD_PADDING,
} as const;

export const FRAME = {
  start: -BOARD_MARGIN,
  size: BOARD_VIEW_SIZE + 2 * BOARD_MARGIN,
} as const;

const FAR_EDGE = BACKGROUND.start + BACKGROUND.size;

export const SIDE_STRIPS: Record<
  Side,
  { x: number; y: number; width: number; height: number }
> = {
  top: { x: 0, y: FRAME.start, width: BOARD_VIEW_SIZE, height: FRAME_WIDTH },
  bottom: { x: 0, y: FAR_EDGE, width: BOARD_VIEW_SIZE, height: FRAME_WIDTH },
  left: { x: FRAME.start, y: 0, width: FRAME_WIDTH, height: BOARD_VIEW_SIZE },
  right: { x: FAR_EDGE, y: 0, width: FRAME_WIDTH, height: BOARD_VIEW_SIZE },
};

export function getBoardCells(): Position[] {
  return Array.from({ length: BOARD_SIZE * BOARD_SIZE }, (_, index) => ({
    x: index % BOARD_SIZE,
    y: Math.floor(index / BOARD_SIZE),
  }));
}

export function toScreenCoordinate(cellIndex: number): number {
  return cellIndex * (CELL_SIZE + GAP_SIZE);
}

export function toScreenCenter(cellIndex: number): number {
  return toScreenCoordinate(cellIndex) + CELL_SIZE / 2;
}
