import { Inject, Injectable, type OnModuleDestroy } from "@nestjs/common";

import { RoomsService } from "./rooms.service.js";

export const EMPTY_ROOM_LIFETIME_MS = 10 * 60 * 1000;

@Injectable()
export class EmptyRoomCleaner implements OnModuleDestroy {
  private readonly timers = new Map<string, NodeJS.Timeout>();

  constructor(@Inject(RoomsService) private readonly rooms: RoomsService) {}

  scheduleRemoval(roomId: string): void {
    this.cancelRemoval(roomId);
    const timer = setTimeout(() => {
      this.timers.delete(roomId);
      this.rooms.deleteRoom(roomId);
    }, EMPTY_ROOM_LIFETIME_MS);
    this.timers.set(roomId, timer);
  }

  cancelRemoval(roomId: string): void {
    clearTimeout(this.timers.get(roomId));
    this.timers.delete(roomId);
  }

  onModuleDestroy(): void {
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers.clear();
  }
}
