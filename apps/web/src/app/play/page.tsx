import { Suspense } from "react";

import { findGameMessage } from "@/online/onlineGameState";
import { OnlineGame } from "@/online/OnlineGame";

const PLAYERS_IN_QUICK_GAME = 2;

export default function PlayPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 py-6">
      <Suspense>
        <h1 className="text-4xl font-semibold tracking-tight">One Way</h1>
        <OnlineGame entryMessage={findGameMessage(PLAYERS_IN_QUICK_GAME)} />
      </Suspense>
    </main>
  );
}
