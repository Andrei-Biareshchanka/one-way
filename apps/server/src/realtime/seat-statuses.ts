import type { SeatStatus } from "@one-way/core";

import type { Room } from "../rooms/room.js";

export function getSeatStatuses(
  room: Room,
  onlineSeats: ReadonlySet<number>,
): SeatStatus[] {
  return room.game.players.map((_, seat) => {
    if (seat >= room.joinedCount) {
      return "empty";
    }

    return onlineSeats.has(seat) ? "online" : "offline";
  });
}
