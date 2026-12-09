import { Injectable } from "@nestjs/common";

import type { Room } from "./room.js";

@Injectable()
export class RoomsService {
  private readonly rooms = new Map<string, Room>();

  countRooms(): number {
    return this.rooms.size;
  }
}
