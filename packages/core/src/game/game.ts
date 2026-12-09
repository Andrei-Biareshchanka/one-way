import { BOARD_SIZE, type Position } from "../board/board.js";
import type { PlacedWall } from "../walls/walls.js";

export type PlayerCount = 2 | 4;
export type Side = "top" | "bottom" | "left" | "right";

export interface Player {
  position: Position;
  goal: Side;
  wallsLeft: number;
}

export interface GameState {
  players: Player[];
  walls: PlacedWall[];
  turn: number;
  winner: number | null;
}

type Seat = Pick<Player, "position" | "goal">;

const MIDDLE = Math.floor(BOARD_SIZE / 2);
const LAST = BOARD_SIZE - 1;

const BOTTOM_SEAT: Seat = { position: { x: MIDDLE, y: LAST }, goal: "top" };
const LEFT_SEAT: Seat = { position: { x: 0, y: MIDDLE }, goal: "right" };
const TOP_SEAT: Seat = { position: { x: MIDDLE, y: 0 }, goal: "bottom" };
const RIGHT_SEAT: Seat = { position: { x: LAST, y: MIDDLE }, goal: "left" };

const SEATS: Record<PlayerCount, readonly Seat[]> = {
  2: [BOTTOM_SEAT, TOP_SEAT],
  4: [BOTTOM_SEAT, LEFT_SEAT, TOP_SEAT, RIGHT_SEAT],
};

export const WALLS_PER_PLAYER: Record<PlayerCount, number> = {
  2: 10,
  4: 5,
};

export function createGame(playerCount: PlayerCount): GameState {
  const players = SEATS[playerCount].map(({ position, goal }) => ({
    position: { ...position },
    goal,
    wallsLeft: WALLS_PER_PLAYER[playerCount],
  }));

  return { players, walls: [], turn: 0, winner: null };
}
