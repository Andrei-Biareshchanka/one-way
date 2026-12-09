import { BOARD_SIZE } from "../board/board.js";
import type { GameState } from "../game/game.js";
import { getNextTurn } from "../moves/turn.js";
import { hasPathToGoal } from "./path.js";
import type { Wall } from "./walls.js";

export type WallError =
  "game-over" | "outside" | "no-walls-left" | "overlap" | "blocks-path";

const LAST_WALL_POINT = BOARD_SIZE - 2;

function isWallPoint(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= LAST_WALL_POINT;
}

function isOverlapping(first: Wall, second: Wall): boolean {
  const distance = {
    x: Math.abs(first.x - second.x),
    y: Math.abs(first.y - second.y),
  };
  if (distance.x === 0 && distance.y === 0) return true;
  if (first.direction !== second.direction) return false;

  return first.direction === "horizontal"
    ? distance.y === 0 && distance.x === 1
    : distance.x === 0 && distance.y === 1;
}

function isBlockingPath({ players, walls }: GameState, wall: Wall): boolean {
  const nextWalls = [...walls, wall];

  return players.some(
    ({ position, goal }) => !hasPathToGoal(position, goal, nextWalls),
  );
}

export function getWallError(state: GameState, wall: Wall): WallError | null {
  const { players, turn, winner, walls } = state;
  if (winner !== null) return "game-over";
  if (!isWallPoint(wall.x) || !isWallPoint(wall.y)) return "outside";
  if (!players[turn]?.wallsLeft) return "no-walls-left";
  if (walls.some((placed) => isOverlapping(placed, wall))) return "overlap";

  if (isBlockingPath(state, wall)) return "blocks-path";

  return null;
}

export function placeWall(state: GameState, wall: Wall): GameState {
  const error = getWallError(state, wall);
  if (error) throw new Error(`Illegal wall: ${error}`);

  const { x, y, direction } = wall;
  const players = state.players.map((player, index) =>
    index === state.turn
      ? { ...player, wallsLeft: player.wallsLeft - 1 }
      : player,
  );
  const walls = [...state.walls, { x, y, direction, owner: state.turn }];

  const nextState = { ...state, players, walls };

  return { ...nextState, turn: getNextTurn(nextState) };
}
