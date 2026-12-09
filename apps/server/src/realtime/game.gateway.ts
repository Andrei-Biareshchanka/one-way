import { Inject, Logger } from "@nestjs/common";
import {
  type OnGatewayConnection,
  type OnGatewayDisconnect,
  WebSocketGateway,
} from "@nestjs/websockets";
import {
  type ClientMessage,
  type PlayerCount,
  type ServerMessage,
  parseClientMessage,
} from "@one-way/core";
import { type RawData, WebSocket } from "ws";

import {
  type ActionResult,
  RoomsService,
  type Seating,
} from "../rooms/rooms.service.js";
import { errorMessage, roomStateMessage } from "./messages.js";

export const GAME_SOCKET_PATH = "/ws";

@WebSocketGateway({ path: GAME_SOCKET_PATH })
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(GameGateway.name);
  private readonly seatings = new Map<WebSocket, Seating>();

  constructor(@Inject(RoomsService) private readonly rooms: RoomsService) {}

  handleConnection(client: WebSocket): void {
    this.logger.log("Client connected");
    client.on("message", (data) => this.handleRawMessage(client, data));
  }

  handleDisconnect(client: WebSocket): void {
    this.seatings.delete(client);
    this.logger.log("Client disconnected");
  }

  private handleRawMessage(client: WebSocket, data: RawData): void {
    const message = parseClientMessage(parseJson(data.toString()));
    if (!message) {
      this.logger.warn("Rejected a message that does not match the protocol");
      send(client, errorMessage("invalid-message"));
      return;
    }
    this.handleMessage(client, message);
  }

  private handleMessage(client: WebSocket, message: ClientMessage): void {
    switch (message.event) {
      case "createRoom":
        return this.handleCreateRoom(client, message.data.playerCount);
      case "joinRoom":
        return this.handleJoinRoom(client, message.data.roomId);
      case "move":
        return this.handleAction(client, (seating) =>
          this.rooms.makeMove(seating, message.data),
        );
      case "placeWall":
        return this.handleAction(client, (seating) =>
          this.rooms.placeWall(seating, message.data),
        );
    }
  }

  private handleCreateRoom(client: WebSocket, playerCount: PlayerCount): void {
    if (this.rejectIfSeated(client)) {
      return;
    }
    this.takeSeat(client, this.rooms.createRoom(playerCount));
  }

  private handleJoinRoom(client: WebSocket, roomId: string): void {
    if (this.rejectIfSeated(client)) {
      return;
    }
    const result = this.rooms.joinRoom(roomId);
    if (!result.ok) {
      send(client, errorMessage(result.code));
      return;
    }
    this.takeSeat(client, { roomId: result.roomId, seat: result.seat });
  }

  private handleAction(
    client: WebSocket,
    perform: (seating: Seating) => ActionResult,
  ): void {
    const seating = this.seatings.get(client);
    if (!seating) {
      send(client, errorMessage("not-in-room"));
      return;
    }
    const result = perform(seating);
    if (!result.ok) {
      send(client, errorMessage(result.code));
      return;
    }
    this.broadcastRoomState(seating.roomId);
  }

  private rejectIfSeated(client: WebSocket): boolean {
    if (!this.seatings.has(client)) {
      return false;
    }
    send(client, errorMessage("already-in-room"));
    return true;
  }

  private takeSeat(client: WebSocket, seating: Seating): void {
    this.seatings.set(client, seating);
    this.broadcastRoomState(seating.roomId);
  }

  private broadcastRoomState(roomId: string): void {
    const room = this.rooms.findRoom(roomId);
    if (!room) {
      return;
    }
    for (const [client, seating] of this.seatings) {
      if (seating.roomId === roomId) {
        send(client, roomStateMessage(room, seating.seat));
      }
    }
  }
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function send(client: WebSocket, message: ServerMessage): void {
  if (client.readyState === WebSocket.OPEN) {
    client.send(JSON.stringify(message));
  }
}
