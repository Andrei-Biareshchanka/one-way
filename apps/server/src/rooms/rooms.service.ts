import { randomUUID } from "node:crypto";

import { Injectable, Logger } from "@nestjs/common";
import {
  applyMove,
  ROOM_CODE_PATTERN,
  createGame,
  getWallError,
  placeWall,
  type PlayerCount,
  type Position,
  type Wall,
} from "@one-way/core";

import type { Room } from "./room.js";
import { generateRoomCode, generateRoomId } from "./room-code.js";
import {
  ACTION_DONE,
  type ActionErrorCode,
  type ActionResult,
  type JoinRoomResult,
  type RejoinRoomResult,
  refuse,
  type Seating,
} from "./room-results.js";
import { getTurnRefusal, isLegalMove } from "./turn-rules.js";

const CREATOR_SEAT = 0;

@Injectable()
export class RoomsService {
  private readonly logger = new Logger(RoomsService.name);
  private readonly rooms = new Map<string, Room>();
  private readonly roomIdsByCode = new Map<string, string>();

  countRooms(): number {
    return this.rooms.size;
  }

  findRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId);
  }

  deleteRoom(roomId: string): void {
    const room = this.rooms.get(roomId);
    if (room) {
      this.retireCode(room);
    }
    if (this.rooms.delete(roomId)) {
      this.logger.log(`Room ${roomId} removed after everyone left`);
    }
  }

  createRoom(playerCount: PlayerCount): Seating {
    const code = this.generateFreeCode();
    const room: Room = {
      id: generateRoomId(),
      code,
      game: createGame(playerCount),
      joinedCount: 1,
      seatTokens: [randomUUID()],
    };
    this.rooms.set(room.id, room);
    this.roomIdsByCode.set(code, room.id);
    this.logger.log(`Room ${room.id} created for ${playerCount} players`);

    return { roomId: room.id, seat: CREATOR_SEAT };
  }

  createMatchedRoom(playerCount: PlayerCount): string {
    const room: Room = {
      id: generateRoomId(),
      code: null,
      game: createGame(playerCount),
      joinedCount: playerCount,
      seatTokens: Array.from({ length: playerCount }, () => randomUUID()),
    };
    this.rooms.set(room.id, room);
    this.logger.log(
      `Room ${room.id} created by matching ${playerCount} players`,
    );

    return room.id;
  }

  joinRoom(reference: string): JoinRoomResult {
    const room = this.findByReference(reference);
    if (!room) {
      return { ok: false, code: "room-not-found" };
    }
    if (room.joinedCount === room.game.players.length) {
      return { ok: false, code: "room-full" };
    }

    const seat = room.joinedCount;
    room.joinedCount += 1;
    room.seatTokens.push(randomUUID());
    if (room.joinedCount === room.game.players.length) {
      this.retireCode(room);
    }
    this.logger.log(`Room ${room.id}: seat ${seat} taken`);

    return { ok: true, roomId: room.id, seat };
  }

  rejoinRoom(roomId: string, playerToken: string): RejoinRoomResult {
    const room = this.rooms.get(roomId);
    if (!room) {
      return { ok: false, code: "room-not-found" };
    }
    const seat = room.seatTokens.indexOf(playerToken);
    if (seat === -1) {
      return { ok: false, code: "invalid-token" };
    }
    this.logger.log(`Room ${room.id}: seat ${seat} rejoined`);

    return { ok: true, roomId: room.id, seat };
  }

  makeMove(seating: Seating, target: Position): ActionResult {
    return this.act(seating, (room) => {
      if (!isLegalMove(room, target)) {
        return "illegal-move";
      }
      room.game = applyMove(room.game, target);

      return null;
    });
  }

  placeWall(seating: Seating, wall: Wall): ActionResult {
    return this.act(seating, (room) => {
      if (getWallError(room.game, wall)) {
        return "illegal-wall";
      }
      room.game = placeWall(room.game, wall);

      return null;
    });
  }

  private act(
    seating: Seating,
    perform: (room: Room) => ActionErrorCode | null,
  ): ActionResult {
    const room = this.rooms.get(seating.roomId);
    if (!room) {
      return refuse("not-in-room");
    }
    const refusal = getTurnRefusal(room, seating.seat) ?? perform(room);

    return refusal ? refuse(refusal) : ACTION_DONE;
  }

  private findByReference(reference: string): Room | undefined {
    if (!ROOM_CODE_PATTERN.test(reference)) {
      return this.rooms.get(reference);
    }
    const roomId = this.roomIdsByCode.get(reference);

    return roomId === undefined ? undefined : this.rooms.get(roomId);
  }

  private retireCode(room: Room): void {
    if (room.code !== null) {
      this.roomIdsByCode.delete(room.code);
      room.code = null;
    }
  }

  private generateFreeCode(): string {
    let code = generateRoomCode();
    while (this.roomIdsByCode.has(code)) {
      code = generateRoomCode();
    }

    return code;
  }
}
