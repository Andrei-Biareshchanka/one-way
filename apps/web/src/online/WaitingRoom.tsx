import type { RoomState } from "@one-way/core";
import Link from "next/link";
import { useState } from "react";

import { BUTTON_CLASS } from "@/shared/buttonClass";

import { getRoomPath, getWaitingHeadline } from "./onlineGameState";
import { SeatList } from "./SeatList";

interface WaitingRoomProps {
  room: RoomState;
}

export function WaitingRoom({ room }: WaitingRoomProps) {
  const [hasCopied, setHasCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const roomLink = `${window.location.origin}${getRoomPath(room.roomId)}`;

  const copyLink = () => {
    navigator.clipboard.writeText(roomLink).then(
      () => setHasCopied(true),
      () => setCopyFailed(true),
    );
  };

  return (
    <section
      aria-label="Waiting room"
      className="flex flex-col items-center gap-3"
    >
      <p className="text-sm text-slate-600">Room code</p>
      <p className="text-5xl font-semibold tracking-widest">{room.roomCode}</p>
      <p aria-live="polite" className="font-medium">
        {getWaitingHeadline(room.seats)}
      </p>
      <SeatList room={room} />
      <p className="text-sm text-slate-600">
        Share the link or the code. The code works only until the room is full.
        The game starts when everyone has joined.
      </p>
      <button type="button" className={BUTTON_CLASS} onClick={copyLink}>
        {hasCopied ? "Link copied" : "Copy link"}
      </button>
      {copyFailed && (
        <p className="text-sm text-red-700">
          Could not copy. The link is {roomLink}
        </p>
      )}
      <Link href="/" className={BUTTON_CLASS}>
        ← Menu
      </Link>
    </section>
  );
}
