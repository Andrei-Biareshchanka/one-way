import type { RoomState, SeatStatus } from "@one-way/core";

import { getPlayerStyle } from "@/board/playerStyles";
import { PresenceDot } from "@/game/PresenceDot";

const SEAT_LABELS: Record<SeatStatus, string> = {
  online: "joined",
  offline: "left",
  empty: "waiting…",
};

interface SeatListProps {
  room: RoomState;
}

export function SeatList({ room }: SeatListProps) {
  return (
    <ul aria-label="Players" className="flex flex-col gap-1">
      {room.seats.map((status, seat) => {
        const style = getPlayerStyle(seat);

        return (
          <li
            key={style.name}
            className={`flex items-center gap-2 ${style.textClass}`}
          >
            <PresenceDot status={status} />
            <span className="font-semibold">
              {style.name}
              {seat === room.seat && " (you)"}
            </span>
            <span className="text-sm text-slate-600">
              {SEAT_LABELS[status]}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
