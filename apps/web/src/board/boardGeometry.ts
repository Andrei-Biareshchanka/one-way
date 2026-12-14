import {
  BOARD_SIZE,
  type Position,
  type Side,
  type Wall,
  type WallDirection,
} from "@one-way/core";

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

export const BOARD_CENTER = BOARD_VIEW_SIZE / 2;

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

const WALL_LENGTH = 2 * CELL_SIZE + GAP_SIZE;
const WALL_ZONE_LENGTH = CELL_SIZE + GAP_SIZE;
const WALL_ZONE_WIDTH = 2 * GAP_SIZE;
const WALL_DIRECTIONS: readonly WallDirection[] = ["horizontal", "vertical"];
const WALL_POINTS_PER_SIDE = BOARD_SIZE - 1;

export function getWallSpots(): Wall[] {
  return WALL_DIRECTIONS.flatMap((direction) =>
    Array.from({ length: WALL_POINTS_PER_SIDE ** 2 }, (_, index) => ({
      x: index % WALL_POINTS_PER_SIDE,
      y: Math.floor(index / WALL_POINTS_PER_SIDE),
      direction,
    })),
  );
}

function toCrossingCenter(pointIndex: number): number {
  return toScreenCoordinate(pointIndex) + CELL_SIZE + GAP_SIZE / 2;
}

function toCenteredRect(
  { x, y, direction }: Wall,
  length: number,
  thickness: number,
) {
  const isHorizontal = direction === "horizontal";
  const width = isHorizontal ? length : thickness;
  const height = isHorizontal ? thickness : length;

  return {
    x: toCrossingCenter(x) - width / 2,
    y: toCrossingCenter(y) - height / 2,
    width,
    height,
  };
}

export function toWallRect(wall: Wall) {
  return toCenteredRect(wall, WALL_LENGTH, GAP_SIZE);
}

export function toWallZoneRect(wall: Wall) {
  return toCenteredRect(wall, WALL_ZONE_LENGTH, WALL_ZONE_WIDTH);
}
