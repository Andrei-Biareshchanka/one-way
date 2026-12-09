import { randomInt } from "node:crypto";

import { Injectable, Logger } from "@nestjs/common";
import {
  applyMove,
  createGame,
  getLegalMoves,
  getWallError,
  placeWall,
  type PlayerCount,
  type Position,
  type ServerErrorCode,
  type Wall,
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

type ActionErrorCode = Extract<
  ServerErrorCode,
  | "not-in-room"
  | "game-not-started"
  | "game-over"
  | "not-your-turn"
  | "illegal-move"
  | "illegal-wall"
>;

export type ActionResult = { ok: true } | { ok: false; code: ActionErrorCode };

const ACTION_DONE: ActionResult = { ok: true };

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

  private generateFreeRoomId(): string {
    let roomId = generateRoomCode();
    while (this.rooms.has(roomId)) {
      roomId = generateRoomCode();
    }

    return roomId;
  }
}

function refuse(code: ActionErrorCode): ActionResult {
  return { ok: false, code };
}

function getTurnRefusal(room: Room, seat: number): ActionErrorCode | null {
  if (room.joinedCount < room.game.players.length) {
    return "game-not-started";
  }

  if (room.game.winner !== null) {
    return "game-over";
  }

  return room.game.turn === seat ? null : "not-your-turn";
}

function isLegalMove(room: Room, target: Position): boolean {
  return getLegalMoves(room.game).some(
    ({ x, y }) => x === target.x && y === target.y,
  );
}

function generateRoomCode(): string {
  return String(randomInt(ROOM_CODE_LIMIT)).padStart(ROOM_CODE_LENGTH, "0");
}
