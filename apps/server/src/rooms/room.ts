import type { GameState } from "@one-way/core";

export interface Room {
  id: string;
  code: string | null;
  game: GameState;
  joinedCount: number;
  seatTokens: string[];
}
