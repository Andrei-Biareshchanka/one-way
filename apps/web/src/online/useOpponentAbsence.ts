import type { RoomState } from "@one-way/core";
import { useEffect, useState } from "react";

import { isOpponentAbsent } from "./onlineGameState";

export const OPPONENT_ABSENCE_LIMIT_MS = 30_000;

export function useOpponentAbsence(
  room: RoomState,
  isReconnecting: boolean,
): boolean {
  const isAbsent = isOpponentAbsent(room) && !isReconnecting;
  const [hasWaitedLongEnough, setHasWaitedLongEnough] = useState(false);

  useEffect(() => {
    if (!isAbsent) {
      return;
    }
    const timer = setTimeout(
      () => setHasWaitedLongEnough(true),
      OPPONENT_ABSENCE_LIMIT_MS,
    );

    return () => {
      clearTimeout(timer);
      setHasWaitedLongEnough(false);
    };
  }, [isAbsent]);

  return isAbsent && hasWaitedLongEnough;
}
