import { useEffect } from "react";

import {
  type EntryMessage,
  isSeatLost,
  type OnlineGameState,
} from "./onlineGameState";
import { forgetSeatToken, saveSeatToken } from "./seatStorage";

function getEntryRoomId(entryMessage: EntryMessage): string | null {
  return entryMessage.event === "joinRoom" ||
    entryMessage.event === "rejoinRoom"
    ? entryMessage.data.roomId
    : null;
}

export function useRememberSeat(
  state: OnlineGameState,
  entryMessage: EntryMessage,
): void {
  const room = state.status === "inRoom" ? state.room : null;
  const roomId = room?.roomId;
  const playerToken = room?.playerToken;
  const hasLostSeat = state.status === "failed" && isSeatLost(state.reason);
  const entryRoomId = getEntryRoomId(entryMessage);

  useEffect(() => {
    if (roomId && playerToken) {
      saveSeatToken(window.localStorage, roomId, playerToken);
    }
  }, [roomId, playerToken]);

  useEffect(() => {
    if (hasLostSeat && entryRoomId) {
      forgetSeatToken(window.localStorage, entryRoomId);
    }
  }, [hasLostSeat, entryRoomId]);
}
