import { describe, expect, it } from "vitest";

import { RoomsService } from "./rooms.service.js";

describe("RoomsService", () => {
  it("starts with no rooms", () => {
    expect(new RoomsService().countRooms()).toBe(0);
  });

  describe("createRoom", () => {
    it("stores the room and gives the first seat to the creator", () => {
      const service = new RoomsService();

      const { roomId, seat } = service.createRoom(2);

      expect(service.countRooms()).toBe(1);
      expect(seat).toBe(0);
      expect(service.findRoom(roomId)?.joinedCount).toBe(1);
    });

    it.each([2, 4] as const)("creates a game for %i players", (playerCount) => {
      const service = new RoomsService();

      const { roomId } = service.createRoom(playerCount);

      expect(service.findRoom(roomId)?.game.players).toHaveLength(playerCount);
    });

    it("uses a code of 6 digits", () => {
      const { roomId } = new RoomsService().createRoom(2);

      expect(roomId).toMatch(/^\d{6}$/);
    });

    it("gives different codes to different rooms", () => {
      const service = new RoomsService();
      const codes = new Set<string>();

      for (let count = 0; count < 200; count += 1) {
        codes.add(service.createRoom(2).roomId);
      }

      expect(codes.size).toBe(200);
    });
  });

  describe("joinRoom", () => {
    it("gives the next free seat", () => {
      const service = new RoomsService();
      const { roomId } = service.createRoom(2);

      expect(service.joinRoom(roomId)).toEqual({ ok: true, roomId, seat: 1 });
    });

    it("fills all four seats in a room for four players", () => {
      const service = new RoomsService();
      const { roomId } = service.createRoom(4);

      expect(service.joinRoom(roomId)).toMatchObject({ ok: true, seat: 1 });
      expect(service.joinRoom(roomId)).toMatchObject({ ok: true, seat: 2 });
      expect(service.joinRoom(roomId)).toMatchObject({ ok: true, seat: 3 });
    });

    it("refuses a full room", () => {
      const service = new RoomsService();
      const { roomId } = service.createRoom(2);
      service.joinRoom(roomId);

      expect(service.joinRoom(roomId)).toEqual({
        ok: false,
        code: "room-full",
      });
    });

    it("does not count a refused player", () => {
      const service = new RoomsService();
      const { roomId } = service.createRoom(2);
      service.joinRoom(roomId);
      service.joinRoom(roomId);

      expect(service.findRoom(roomId)?.joinedCount).toBe(2);
    });

    it("refuses an unknown room", () => {
      expect(new RoomsService().joinRoom("000000")).toEqual({
        ok: false,
        code: "room-not-found",
      });
    });
  });

  describe("findRoom", () => {
    it("returns nothing for an unknown room", () => {
      expect(new RoomsService().findRoom("000000")).toBeUndefined();
    });
  });
});
