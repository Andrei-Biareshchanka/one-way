export const BOARD_SIZE = 9;

export interface Position {
  x: number;
  y: number;
}

export function isInsideBoard({ x, y }: Position): boolean {
  return x >= 0 && y >= 0 && x < BOARD_SIZE && y < BOARD_SIZE;
}

export function isSamePosition(first: Position, second: Position): boolean {
  return first.x === second.x && first.y === second.y;
}
