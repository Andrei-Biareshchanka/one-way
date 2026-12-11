import { type Position, SEAT_TAKEN_CLOSE_CODE, type Wall } from "@one-way/core";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";

import {
  openConnection,
  type OnlineConnection,
  SERVER_URL,
} from "./onlineConnection";
import {
  type EntryMessage,
  INITIAL_ONLINE_STATE,
  onlineGameReducer,
  withSavedSeat,
} from "./onlineGameState";
import { findSeatToken } from "./seatStorage";
import { useReconnect } from "./useReconnect";
import { useRememberSeat } from "./useRememberSeat";
import { useRoomAddress } from "./useRoomAddress";

function loadOpeningMessage(entryMessage: EntryMessage): EntryMessage {
  const playerToken =
    entryMessage.event === "joinRoom"
      ? findSeatToken(window.localStorage, entryMessage.data.roomId)
      : null;

  return withSavedSeat(entryMessage, playerToken);
}

export function useOnlineGame(entryMessage: EntryMessage) {
  const [state, dispatch] = useReducer(onlineGameReducer, INITIAL_ONLINE_STATE);
  const connectionRef = useRef<OnlineConnection | null>(null);
  const [entry] = useState(entryMessage);
  useRememberSeat(state, entry);
  useRoomAddress(state);

  const connect = useCallback((openingMessage: EntryMessage) => {
    connectionRef.current?.close();
    connectionRef.current = openConnection(
      SERVER_URL,
      JSON.stringify(openingMessage),
      {
        onMessage: (message) => dispatch({ type: "serverMessage", message }),
        onClose: (code) =>
          dispatch({
            type: "connectionClosed",
            isSeatTaken: code === SEAT_TAKEN_CLOSE_CODE,
          }),
      },
    );
  }, []);

  useReconnect(state, connect);

  useEffect(() => {
    // React runs effects twice in development. Opening the socket on the next
    // tick lets the first run be cancelled, so we do not take two seats.
    const timer = setTimeout(() => connect(loadOpeningMessage(entry)), 0);

    return () => {
      clearTimeout(timer);
      connectionRef.current?.close();
      connectionRef.current = null;
      dispatch({ type: "reset" });
    };
  }, [entry, connect]);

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
