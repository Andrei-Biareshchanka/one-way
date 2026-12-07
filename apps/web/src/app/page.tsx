import { createGame, getLegalMoves, type PlayerCount } from "@one-way/core";

import { Board } from "@/board/Board";

const PLAYER_COUNT: PlayerCount = 2;

export default function HomePage() {
  const game = createGame(PLAYER_COUNT);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6">
      <h1 className="text-4xl font-semibold tracking-tight">One Way</h1>
      <Board
        players={game.players}
        turn={game.turn}
        legalMoves={getLegalMoves(game)}
      />
    </main>
  );
}
