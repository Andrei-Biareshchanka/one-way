import type { ClientMessage, ServerMessage } from "@one-way/core";

import { parseServerMessage } from "./parseServerMessage";

export const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL ?? "ws://localhost:3001/ws";

export interface OnlineConnection {
  send: (message: ClientMessage) => void;
  close: () => void;
}

interface ConnectionHandlers {
  onMessage: (message: ServerMessage) => void;
  onClose: (code: number) => void;
}

export function openConnection(
  url: string,
  openingMessage: string,
  { onMessage, onClose }: ConnectionHandlers,
): OnlineConnection {
  const socket = new WebSocket(url);
  let isClosedByUs = false;

  socket.addEventListener("open", () => socket.send(openingMessage));
  socket.addEventListener("message", (event) => {
    const message = parseServerMessage(event.data);
    if (!message) {
      console.warn("Ignored a message from the server that is not understood");
      return;
    }
    onMessage(message);
  });
  socket.addEventListener("close", (event) => {
    if (!isClosedByUs) {
      onClose(event.code);
    }
  });

  return {
    send: (message) => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(message));
      }
    },
    close: () => {
      isClosedByUs = true;
      socket.close();
    },
  };
}
