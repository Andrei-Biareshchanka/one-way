import { notFound } from "next/navigation";
import { Suspense } from "react";

import { createRoomMessage } from "@/online/onlineGameState";
import { OnlineGame } from "@/online/OnlineGame";
import { PLAYER_COUNTS } from "@/shared/playerCounts";

export function generateStaticParams() {
  return Object.keys(PLAYER_COUNTS).map((players) => ({ players }));
}

async function CreatedRoom({
  params,
}: Pick<PageProps<"/online/[players]">, "params">) {
  const { players } = await params;
  const playerCount = PLAYER_COUNTS[players];
  if (!playerCount) notFound();

  return (
    <>
      <h1 className="text-4xl font-semibold tracking-tight">One Way</h1>
      <OnlineGame
        key={playerCount}
        entryMessage={createRoomMessage(playerCount)}
      />
    </>
  );
}

export default function CreateRoomPage({
  params,
}: PageProps<"/online/[players]">) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 py-6">
      <Suspense>
        <CreatedRoom params={params} />
      </Suspense>
    </main>
  );
}
