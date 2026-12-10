import type { GameState } from "@one-way/core";

export interface Room {
  id: string;
  game: GameState;
  joinedCount: number;
  seatTokens: string[];
}
