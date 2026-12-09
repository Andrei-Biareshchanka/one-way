import type { Position, Wall } from "@one-way/core";
import { useCallback, useEffect, useReducer, useRef } from "react";

import {
  openConnection,
  type OnlineConnection,
  SERVER_URL,
} from "./onlineConnection";
import {
  type EntryMessage,
  INITIAL_ONLINE_STATE,
  onlineGameReducer,
} from "./onlineGameState";

export function useOnlineGame(entryMessage: EntryMessage) {
  const [state, dispatch] = useReducer(onlineGameReducer, INITIAL_ONLINE_STATE);
  const connectionRef = useRef<OnlineConnection | null>(null);
  const openingMessage = JSON.stringify(entryMessage);

  useEffect(() => {
    // React runs effects twice in development. Opening the socket on the next
    // tick lets the first run be cancelled, so we do not take two seats.
    const timer = setTimeout(() => {
      connectionRef.current = openConnection(SERVER_URL, openingMessage, {
        onMessage: (message) => dispatch({ type: "serverMessage", message }),
        onClose: () => dispatch({ type: "connectionClosed" }),
      });
    }, 0);

    return () => {
      clearTimeout(timer);
      connectionRef.current?.close();
      connectionRef.current = null;
      dispatch({ type: "reset" });
    };
  }, [openingMessage]);

  const move = useCallback(({ x, y }: Position) => {
    connectionRef.current?.send({ event: "move", data: { x, y } });
  }, []);

  const buildWall = useCallback(({ x, y, direction }: Wall) => {
    connectionRef.current?.send({
      event: "placeWall",
      data: { x, y, direction },
    });
  }, []);

  return { state, move, buildWall };
}
