import type { GameState } from "@one-way/core";

import { getPlayerStyle } from "@/board/playerStyles";

type GameStatusProps = Pick<GameState, "turn" | "winner">;

export function GameStatus({ turn, winner }: GameStatusProps) {
  const { name, textClass } = getPlayerStyle(winner ?? turn);

  return (
    <p aria-live="polite" className="text-lg">
      <span className={`font-semibold ${textClass}`}>{name}</span>
      {winner === null ? " to move" : " wins!"}
    </p>
  );
}
