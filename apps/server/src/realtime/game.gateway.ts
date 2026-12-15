import { Inject, Logger } from "@nestjs/common";
import {
  type OnGatewayConnection,
  type OnGatewayDisconnect,
  WebSocketGateway,
} from "@nestjs/websockets";
import {
  type ClientMessage,
  type PlayerCount,
  SEAT_TAKEN_CLOSE_CODE,
} from "@one-way/core";
import type { IncomingMessage } from "node:http";

import type { RawData, WebSocket } from "ws";

import { EmptyRoomCleaner } from "../rooms/empty-room-cleaner.js";
import type { ActionResult, Seating } from "../rooms/room-results.js";
import { RoomsService } from "../rooms/rooms.service.js";
import { HeartbeatMonitor } from "./heartbeat-monitor.js";
import { JoinAttemptLimiter } from "./join-attempt-limiter.js";
import { Matchmaker } from "./matchmaker.js";
import { SeatRegistry } from "./seat-registry.js";
import { getSeatStatuses } from "./seat-statuses.js";
import {
  errorMessage,
  parseIncoming,
  roomStateMessage,
  searchingMessage,
  send,
} from "./wire.js";

export const GAME_SOCKET_PATH = "/ws";

@WebSocketGateway({ path: GAME_SOCKET_PATH })
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(GameGateway.name);
  private readonly seats = new SeatRegistry();
  private readonly joinLimiter = new JoinAttemptLimiter();
  private readonly matchmaker = new Matchmaker<WebSocket>();
  private readonly addresses = new WeakMap<WebSocket, string>();

  constructor(
    @Inject(RoomsService) private readonly rooms: RoomsService,
    @Inject(HeartbeatMonitor) private readonly heartbeat: HeartbeatMonitor,
    @Inject(EmptyRoomCleaner) private readonly cleaner: EmptyRoomCleaner,
  ) {}

  handleConnection(client: WebSocket, request: IncomingMessage): void {
    this.logger.log("Client connected");
    this.addresses.set(client, request.socket.remoteAddress ?? "unknown");
    client.on("message", (data) => this.handleRawMessage(client, data));
    this.heartbeat.watch(client);
  }

  handleDisconnect(client: WebSocket): void {
    this.heartbeat.forget(client);
    this.matchmaker.cancel(client);
    const seating = this.seats.release(client);
    this.logger.log("Client disconnected");
    if (seating) {
      this.handleSeatLeft(seating.roomId);
    }
  }

  private handleSeatLeft(roomId: string): void {
    if (this.seats.clientsInRoom(roomId).length === 0) {
      this.cleaner.scheduleRemoval(roomId);
      return;
    }
    this.broadcastRoomState(roomId);
  }

  private handleRawMessage(client: WebSocket, data: RawData): void {
    const message = parseIncoming(data);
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
      case "findGame":
        return this.handleFindGame(client, message.data.playerCount);
      case "joinRoom":
        return this.handleJoinRoom(client, message.data.roomId);
      case "rejoinRoom":
        return this.handleRejoinRoom(client, message.data);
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

  private handleFindGame(client: WebSocket, playerCount: PlayerCount): void {
    if (this.rejectIfSeated(client)) {
      return;
    }
    const players = this.matchmaker.enqueue(client, playerCount);
    if (!players) {
      send(client, searchingMessage(playerCount));
      return;
    }
    const roomId = this.rooms.createMatchedRoom(playerCount);
    players.forEach((player, seat) =>
      this.seats.seat(player, { roomId, seat }),
    );
    this.broadcastRoomState(roomId);
  }

  private handleJoinRoom(client: WebSocket, roomId: string): void {
    if (this.rejectIfSeated(client)) {
      return;
    }
    const address = this.addresses.get(client) ?? "unknown";
    if (this.joinLimiter.isBlocked(address)) {
      send(client, errorMessage("too-many-attempts"));
      return;
    }
    const result = this.rooms.joinRoom(roomId);
    if (!result.ok) {
      if (result.code === "room-not-found") {
        this.joinLimiter.recordFailure(address);
      }
      send(client, errorMessage(result.code));
      return;
    }
    this.takeSeat(client, { roomId: result.roomId, seat: result.seat });
  }

  private handleRejoinRoom(
    client: WebSocket,
    { roomId, playerToken }: { roomId: string; playerToken: string },
  ): void {
    if (this.rejectIfSeated(client)) {
      return;
    }
    const result = this.rooms.rejoinRoom(roomId, playerToken);
    if (!result.ok) {
      send(client, errorMessage(result.code));
      return;
    }
    const seating = { roomId: result.roomId, seat: result.seat };
    this.replaceOldClient(seating);
    this.takeSeat(client, seating);
  }

  private replaceOldClient(seating: Seating): void {
    const oldClient = this.seats.findClient(seating);
    if (!oldClient) {
      return;
    }
    this.seats.release(oldClient);
    oldClient.close(SEAT_TAKEN_CLOSE_CODE);
  }

  private handleAction(
    client: WebSocket,
    perform: (seating: Seating) => ActionResult,
  ): void {
    const seating = this.seats.find(client);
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
    if (!this.seats.find(client) && !this.matchmaker.isWaiting(client)) {
      return false;
    }
    send(client, errorMessage("already-in-room"));
    return true;
  }

  private takeSeat(client: WebSocket, seating: Seating): void {
    this.seats.seat(client, seating);
    this.cleaner.cancelRemoval(seating.roomId);
    this.broadcastRoomState(seating.roomId);
  }

  private broadcastRoomState(roomId: string): void {
    const room = this.rooms.findRoom(roomId);
    if (!room) {
      return;
    }
    const clients = this.seats.clientsInRoom(roomId);
    const seatStatuses = getSeatStatuses(
      room,
      new Set(clients.map(({ seat }) => seat)),
    );
    for (const { client, seat } of clients) {
      send(client, roomStateMessage(room, seat, seatStatuses));
    }
  }
}
