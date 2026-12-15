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

    it("uses a long id that cannot be guessed", () => {
      const { roomId } = new RoomsService().createRoom(2);

      expect(roomId).toMatch(/^[a-z0-9]{16}$/);
    });

    it("gives the waiting room a code of 6 digits", () => {
      const service = new RoomsService();
      const { roomId } = service.createRoom(2);

      expect(service.findRoom(roomId)?.code).toMatch(/^\d{6}$/);
    });

    it("gives different ids to different rooms", () => {
      const service = new RoomsService();
      const codes = new Set<string>();

      for (let count = 0; count < 200; count += 1) {
        codes.add(service.createRoom(2).roomId);
      }

      expect(codes.size).toBe(200);
    });
  });

  describe("createMatchedRoom", () => {
    it("creates a room with every seat taken and its own token", () => {
      const service = new RoomsService();

      const roomId = service.createMatchedRoom(2);
      const room = service.findRoom(roomId);

      expect(room?.joinedCount).toBe(2);
      expect(new Set(room?.seatTokens).size).toBe(2);
    });

    it("has no code, because nobody can join it", () => {
      const service = new RoomsService();

      const roomId = service.createMatchedRoom(2);

      expect(service.findRoom(roomId)?.code).toBeNull();
      expect(service.joinRoom(roomId)).toEqual({
        ok: false,
        code: "room-full",
      });
    });

    it("lets the players start playing at once", () => {
      const service = new RoomsService();
      const roomId = service.createMatchedRoom(2);

      expect(service.makeMove({ roomId, seat: 0 }, { x: 4, y: 7 })).toEqual({
        ok: true,
      });
    });
  });

  describe("joining by code", () => {
    function createWaitingRoom(playerCount: 2 | 4) {
      const service = new RoomsService();
      const { roomId } = service.createRoom(playerCount);
      const code = service.findRoom(roomId)?.code ?? "";

      return { service, roomId, code };
    }

    it("finds the room by its code", () => {
      const { service, roomId, code } = createWaitingRoom(2);

      expect(service.joinRoom(code)).toEqual({ ok: true, roomId, seat: 1 });
    });

    it("stops working when the last seat is taken", () => {
      const { service, roomId, code } = createWaitingRoom(2);
      service.joinRoom(roomId);

      expect(service.joinRoom(code)).toEqual({
        ok: false,
        code: "room-not-found",
      });
      expect(service.findRoom(roomId)?.code).toBeNull();
    });

    it("keeps working while seats are free", () => {
      const { service, roomId, code } = createWaitingRoom(4);
      service.joinRoom(code);
      service.joinRoom(code);

      expect(service.joinRoom(code)).toEqual({ ok: true, roomId, seat: 3 });
      expect(service.joinRoom(code)).toMatchObject({ ok: false });
    });

    it("still answers room-full for the id of a full room", () => {
      const { service, roomId } = createWaitingRoom(2);
      service.joinRoom(roomId);

      expect(service.joinRoom(roomId)).toEqual({
        ok: false,
        code: "room-full",
      });
    });

    it("stops working when the room is deleted", () => {
      const { service, roomId, code } = createWaitingRoom(2);

      service.deleteRoom(roomId);

      expect(service.joinRoom(code)).toMatchObject({ ok: false });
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
      expect(new RoomsService().joinRoom("a".repeat(16))).toEqual({
        ok: false,
        code: "room-not-found",
      });
    });
  });

  describe("rejoinRoom", () => {
    function createFullRoom(service: RoomsService): string {
      const { roomId } = service.createRoom(2);
      service.joinRoom(roomId);

      return roomId;
    }

    function tokenOf(service: RoomsService, roomId: string, seat: number) {
      return service.findRoom(roomId)?.seatTokens[seat] ?? "";
    }

    it("gives every seat its own token", () => {
      const service = new RoomsService();
      const roomId = createFullRoom(service);

      const tokens = service.findRoom(roomId)?.seatTokens;

      expect(new Set(tokens).size).toBe(2);
    });

    it("returns the seat that belongs to the token", () => {
      const service = new RoomsService();
      const roomId = createFullRoom(service);

      expect(service.rejoinRoom(roomId, tokenOf(service, roomId, 1))).toEqual({
        ok: true,
        roomId,
        seat: 1,
      });
    });

    it("refuses a token that does not belong to the room", () => {
      const service = new RoomsService();
      const roomId = createFullRoom(service);

      expect(service.rejoinRoom(roomId, "wrong")).toEqual({
        ok: false,
        code: "invalid-token",
      });
    });

    it("refuses a token from another room", () => {
      const service = new RoomsService();
      const roomId = createFullRoom(service);
      const otherRoomId = createFullRoom(service);

      expect(
        service.rejoinRoom(roomId, tokenOf(service, otherRoomId, 0)),
      ).toEqual({ ok: false, code: "invalid-token" });
    });

    it("answers room-not-found for an unknown room", () => {
      expect(new RoomsService().rejoinRoom("a".repeat(16), "token")).toEqual({
        ok: false,
        code: "room-not-found",
      });
    });
  });

  describe("playing", () => {
    function startGame(): { service: RoomsService; roomId: string } {
      const service = new RoomsService();
      const { roomId } = service.createRoom(2);
      service.joinRoom(roomId);

      return { service, roomId };
    }

    it("refuses actions until every player has joined", () => {
      const service = new RoomsService();
      const { roomId } = service.createRoom(2);
      const seating = { roomId, seat: 0 };

      expect(service.makeMove(seating, { x: 4, y: 7 })).toEqual({
        ok: false,
        code: "game-not-started",
      });
      expect(
        service.placeWall(seating, { x: 0, y: 0, direction: "horizontal" }),
      ).toEqual({ ok: false, code: "game-not-started" });
    });

    it("refuses a player who is not on turn", () => {
      const { service, roomId } = startGame();

      expect(service.makeMove({ roomId, seat: 1 }, { x: 4, y: 1 })).toEqual({
        ok: false,
        code: "not-your-turn",
      });
    });

    it("refuses an unknown room", () => {
      expect(
        new RoomsService().makeMove(
          { roomId: "000000", seat: 0 },
          { x: 4, y: 7 },
        ),
      ).toEqual({ ok: false, code: "not-in-room" });
    });

    it("applies a legal move and passes the turn", () => {
      const { service, roomId } = startGame();

      const result = service.makeMove({ roomId, seat: 0 }, { x: 4, y: 7 });

      expect(result).toEqual({ ok: true });
      const { game } = service.findRoom(roomId)!;
      expect(game.players[0]?.position).toEqual({ x: 4, y: 7 });
      expect(game.turn).toBe(1);
    });

    it("keeps the game as it was after an illegal move", () => {
      const { service, roomId } = startGame();
      const before = service.findRoom(roomId)!.game;

      const result = service.makeMove({ roomId, seat: 0 }, { x: 0, y: 0 });

      expect(result).toEqual({ ok: false, code: "illegal-move" });
      expect(service.findRoom(roomId)!.game).toBe(before);
    });

    it("places a wall and passes the turn", () => {
      const { service, roomId } = startGame();

      const result = service.placeWall(
        { roomId, seat: 0 },
        { x: 3, y: 3, direction: "horizontal" },
      );

      expect(result).toEqual({ ok: true });
      const { game } = service.findRoom(roomId)!;
      expect(game.walls).toHaveLength(1);
      expect(game.players[0]?.wallsLeft).toBe(9);
      expect(game.turn).toBe(1);
    });

    it("refuses a wall outside the board", () => {
      const { service, roomId } = startGame();

      const result = service.placeWall(
        { roomId, seat: 0 },
        { x: 8, y: 8, direction: "vertical" },
      );

      expect(result).toEqual({ ok: false, code: "illegal-wall" });
    });
  });

  describe("findRoom", () => {
    it("returns nothing for an unknown room", () => {
      expect(new RoomsService().findRoom("000000")).toBeUndefined();
    });
  });

  describe("deleteRoom", () => {
    it("removes the room", () => {
      const service = new RoomsService();
      const { roomId } = service.createRoom(2);

      service.deleteRoom(roomId);

      expect(service.findRoom(roomId)).toBeUndefined();
      expect(service.countRooms()).toBe(0);
    });

    it("ignores an unknown room", () => {
      const service = new RoomsService();
      service.createRoom(2);

      service.deleteRoom("a".repeat(16));

      expect(service.countRooms()).toBe(1);
    });
  });
});
