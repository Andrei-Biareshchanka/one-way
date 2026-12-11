import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  EMPTY_ROOM_LIFETIME_MS,
  EmptyRoomCleaner,
} from "./empty-room-cleaner.js";
import { RoomsService } from "./rooms.service.js";

describe("EmptyRoomCleaner", () => {
  let rooms: RoomsService;
  let cleaner: EmptyRoomCleaner;
  let roomId: string;

  beforeEach(() => {
    vi.useFakeTimers();
    rooms = new RoomsService();
    cleaner = new EmptyRoomCleaner(rooms);
    roomId = rooms.createRoom(2).roomId;
  });

  afterEach(() => {
    cleaner.onModuleDestroy();
    vi.useRealTimers();
  });

  it("keeps the room until the time is up", () => {
    cleaner.scheduleRemoval(roomId);

    vi.advanceTimersByTime(EMPTY_ROOM_LIFETIME_MS - 1);

    expect(rooms.findRoom(roomId)).toBeDefined();
  });

  it("removes the room when the time is up", () => {
    cleaner.scheduleRemoval(roomId);

    vi.advanceTimersByTime(EMPTY_ROOM_LIFETIME_MS);

    expect(rooms.findRoom(roomId)).toBeUndefined();
  });

  it("keeps the room when the removal is cancelled", () => {
    cleaner.scheduleRemoval(roomId);

    cleaner.cancelRemoval(roomId);
    vi.advanceTimersByTime(EMPTY_ROOM_LIFETIME_MS);

    expect(rooms.findRoom(roomId)).toBeDefined();
  });

  it("starts counting again when the removal is scheduled again", () => {
    cleaner.scheduleRemoval(roomId);
    vi.advanceTimersByTime(EMPTY_ROOM_LIFETIME_MS - 1);

    cleaner.scheduleRemoval(roomId);
    vi.advanceTimersByTime(EMPTY_ROOM_LIFETIME_MS - 1);

    expect(rooms.findRoom(roomId)).toBeDefined();
  });

  it("stops every timer when the module is destroyed", () => {
    cleaner.scheduleRemoval(roomId);

    cleaner.onModuleDestroy();
    vi.advanceTimersByTime(EMPTY_ROOM_LIFETIME_MS);

    expect(rooms.findRoom(roomId)).toBeDefined();
  });
});
