import { randomInt } from "node:crypto";

import { Injectable, Logger } from "@nestjs/common";
import {
  createGame,
  type PlayerCount,
  type ServerErrorCode,
} from "@one-way/core";

import type { Room } from "./room.js";

const ROOM_CODE_LENGTH = 6;
const ROOM_CODE_LIMIT = 10 ** ROOM_CODE_LENGTH;
const CREATOR_SEAT = 0;

export interface Seating {
  roomId: string;
  seat: number;
}

export type JoinRoomResult =
  | ({ ok: true } & Seating)
  | {
      ok: false;
      code: Extract<ServerErrorCode, "room-not-found" | "room-full">;
    };

@Injectable()
export class RoomsService {
  private readonly logger = new Logger(RoomsService.name);
  private readonly rooms = new Map<string, Room>();

  countRooms(): number {
    return this.rooms.size;
  }

  findRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId);
  }

  createRoom(playerCount: PlayerCount): Seating {
    const room: Room = {
      id: this.generateFreeRoomId(),
      game: createGame(playerCount),
      joinedCount: 1,
    };
    this.rooms.set(room.id, room);
    this.logger.log(`Room ${room.id} created for ${playerCount} players`);

    return { roomId: room.id, seat: CREATOR_SEAT };
  }

  joinRoom(roomId: string): JoinRoomResult {
    const room = this.rooms.get(roomId);
    if (!room) {
      return { ok: false, code: "room-not-found" };
    }
    if (room.joinedCount === room.game.players.length) {
      return { ok: false, code: "room-full" };
    }

    const seat = room.joinedCount;
    room.joinedCount += 1;
    this.logger.log(`Room ${room.id}: seat ${seat} taken`);

    return { ok: true, roomId: room.id, seat };
  }

  private generateFreeRoomId(): string {
    let roomId = generateRoomCode();
    while (this.rooms.has(roomId)) {
      roomId = generateRoomCode();
    }

    return roomId;
  }
}

function generateRoomCode(): string {
  return String(randomInt(ROOM_CODE_LIMIT)).padStart(ROOM_CODE_LENGTH, "0");
}
