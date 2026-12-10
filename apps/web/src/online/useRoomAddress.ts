import { useEffect } from "react";

import { getRoomPath, type OnlineGameState } from "./onlineGameState";

export function useRoomAddress(state: OnlineGameState): void {
  const roomId = state.status === "inRoom" ? state.room.roomId : null;

  useEffect(() => {
    if (!roomId) {
      return;
    }
    const roomPath = getRoomPath(roomId);
    if (window.location.pathname !== roomPath) {
      window.history.replaceState(null, "", roomPath);
    }
  }, [roomId]);
}
