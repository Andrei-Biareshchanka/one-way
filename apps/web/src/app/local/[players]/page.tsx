import type { PlayerCount } from "@one-way/core";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LocalGame } from "@/game/LocalGame";

const PLAYER_COUNTS: Partial<Record<string, PlayerCount>> = { "2": 2, "4": 4 };

export function generateStaticParams() {
  return Object.keys(PLAYER_COUNTS).map((players) => ({ players }));
}

async function GameFromParams({
  params,
}: Pick<PageProps<"/local/[players]">, "params">) {
  const { players } = await params;
  const playerCount = PLAYER_COUNTS[players];
  if (!playerCount) notFound();

  return (
    <>
      <h1 className="text-4xl font-semibold tracking-tight">One Way</h1>
      <LocalGame key={playerCount} playerCount={playerCount} />
    </>
  );
}

export default function LocalGamePage({
  params,
}: PageProps<"/local/[players]">) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 py-6">
      <Suspense>
        <GameFromParams params={params} />
      </Suspense>
    </main>
  );
}
