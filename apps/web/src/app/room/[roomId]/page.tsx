import { ROOM_REFERENCE_PATTERN } from "@one-way/core";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { joinRoomMessage } from "@/online/onlineGameState";
import { OnlineGame } from "@/online/OnlineGame";

async function JoinedRoom({
  params,
}: Pick<PageProps<"/room/[roomId]">, "params">) {
  const { roomId } = await params;
  if (!ROOM_REFERENCE_PATTERN.test(roomId)) notFound();

  return (
    <>
      <h1 className="text-4xl font-semibold tracking-tight">One Way</h1>
      <OnlineGame key={roomId} entryMessage={joinRoomMessage(roomId)} />
    </>
  );
}

export default function JoinRoomPage({ params }: PageProps<"/room/[roomId]">) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 py-6">
      <Suspense>
        <JoinedRoom params={params} />
      </Suspense>
    </main>
  );
}
