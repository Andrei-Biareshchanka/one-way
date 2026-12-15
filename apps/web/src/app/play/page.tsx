import { Suspense } from "react";

import { findGameMessage } from "@/online/onlineGameState";
import { OnlineGame } from "@/online/OnlineGame";

const PLAYERS_IN_QUICK_GAME = 2;

async function Search({
  searchParams,
}: Pick<PageProps<"/play">, "searchParams">) {
  const { round } = await searchParams;

  return (
    <>
      <h1 className="text-4xl font-semibold tracking-tight">One Way</h1>
      <OnlineGame
        key={round?.toString() ?? "first"}
        entryMessage={findGameMessage(PLAYERS_IN_QUICK_GAME)}
      />
    </>
  );
}

export default function PlayPage({ searchParams }: PageProps<"/play">) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 py-6">
      <Suspense>
        <Search searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
