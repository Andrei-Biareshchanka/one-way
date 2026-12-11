import { useEffect } from "react";

import {
  type EntryMessage,
  getReconnectDelay,
  type OnlineGameState,
  rejoinRoomMessage,
} from "./onlineGameState";

export function useReconnect(
  state: OnlineGameState,
  connect: (openingMessage: EntryMessage) => void,
): void {
  const room = state.status === "reconnecting" ? state.room : null;
  const attempt = state.status === "reconnecting" ? state.attempt : null;

  useEffect(() => {
    if (room === null || attempt === null) {
      return;
    }
    const timer = setTimeout(
      () => connect(rejoinRoomMessage(room)),
      getReconnectDelay(attempt),
    );

    return () => clearTimeout(timer);
  }, [room, attempt, connect]);
}
