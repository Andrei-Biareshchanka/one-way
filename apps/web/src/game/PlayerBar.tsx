import {
  WALLS_PER_PLAYER,
  type GameState,
  type PlayerCount,
  type SeatStatus,
} from "@one-way/core";

import { getPlayerStyle } from "@/board/playerStyles";

import { PlayerCard } from "./PlayerCard";

interface PlayerBarProps extends Pick<
  GameState,
  "players" | "turn" | "winner"
> {
  playerCount: PlayerCount;
  seatStatuses?: SeatStatus[];
}

export function PlayerBar({
  players,
  turn,
  winner,
  playerCount,
  seatStatuses,
}: PlayerBarProps) {
  const activePlayer = winner ?? turn;
  const hasWinner = winner !== null;

  return (
    <>
      <p aria-live="polite" className="sr-only">
        {getPlayerStyle(activePlayer).name}
        {hasWinner ? " wins!" : " to move"}
      </p>
      <ul
        aria-label="Walls left"
        className="flex flex-wrap justify-center gap-2"
      >
        {players.map((player, index) => (
          <PlayerCard
            key={player.goal}
            style={getPlayerStyle(index)}
            wallsLeft={player.wallsLeft}
            wallsTotal={WALLS_PER_PLAYER[playerCount]}
            isActive={index === activePlayer}
            isWinner={index === winner}
            presence={seatStatuses?.[index]}
          />
        ))}
      </ul>
    </>
  );
}
