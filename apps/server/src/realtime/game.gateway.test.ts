import "reflect-metadata";

import type { INestApplication } from "@nestjs/common";
import { WsAdapter } from "@nestjs/platform-ws";
import { Test } from "@nestjs/testing";
import { SEAT_TAKEN_CLOSE_CODE, type ServerMessage } from "@one-way/core";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { AppModule } from "../app.module.js";
import { EmptyRoomCleaner } from "../rooms/empty-room-cleaner.js";
import { RoomsService } from "../rooms/rooms.service.js";
import { GAME_SOCKET_PATH } from "./game.gateway.js";
import { TestClient } from "./test-client.js";

describe("GameGateway", () => {
  let app: INestApplication;
  let url: string;
  let clients: TestClient[] = [];

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    app.useWebSocketAdapter(new WsAdapter(app));
    await app.listen(0);
    const address = (await app.getUrl()).replace("[::1]", "localhost");
    url = `${address.replace("http", "ws")}${GAME_SOCKET_PATH}`;
  });

  afterEach(() => {
    clients.forEach((client) => client.close());
    clients = [];
  });

  afterAll(() => app.close());

  async function connectClient(): Promise<TestClient> {
    const client = await TestClient.connect(url);
    clients.push(client);

    return client;
  }

  async function createRoom(playerCount: 2 | 4): Promise<{
    creator: TestClient;
    roomId: string;
  }> {
    const creator = await connectClient();
    creator.sendJson({ event: "createRoom", data: { playerCount } });
    const message = await creator.nextMessage();
    if (message.event !== "roomState") {
      throw new Error(`Expected roomState, got ${message.event}`);
    }

    return { creator, roomId: message.data.roomId };
  }

  it("creates a room and sends its state to the creator", async () => {
    const client = await connectClient();

    client.sendJson({ event: "createRoom", data: { playerCount: 2 } });
    const message = await client.nextMessage();

    expect(message).toMatchObject({
      event: "roomState",
      data: { seat: 0, joinedCount: 1 },
    });
    expect(message.event === "roomState" && message.data.roomId).toMatch(
      /^[a-z0-9]{16}$/,
    );
    expect(message.event === "roomState" && message.data.roomCode).toMatch(
      /^\d{6}$/,
    );
  });

  describe("joining by code", () => {
    async function createRoomWithCode() {
      const creator = await connectClient();
      creator.sendJson({ event: "createRoom", data: { playerCount: 2 } });
      const message = await creator.nextMessage();
      if (message.event !== "roomState" || !message.data.roomCode) {
        throw new Error("Expected a room with a code");
      }

      return message.data;
    }

    it("seats the guest in the room the code belongs to", async () => {
      const { roomId, roomCode } = await createRoomWithCode();
      const guest = await connectClient();

      guest.sendJson({ event: "joinRoom", data: { roomId: roomCode } });

      expect(await guest.nextMessage()).toMatchObject({
        event: "roomState",
        data: { roomId, roomCode: null, seat: 1 },
      });
    });
  });

  it("gives the joining player the next seat", async () => {
    const { roomId } = await createRoom(2);
    const guest = await connectClient();

    guest.sendJson({ event: "joinRoom", data: { roomId } });

    expect(await guest.nextMessage()).toMatchObject({
      event: "roomState",
      data: { roomId, seat: 1, joinedCount: 2 },
    });
  });

  it("tells the other players when someone joins", async () => {
    const { creator, roomId } = await createRoom(2);
    const guest = await connectClient();

    guest.sendJson({ event: "joinRoom", data: { roomId } });

    expect(await creator.nextMessage()).toMatchObject({
      event: "roomState",
      data: { seat: 0, joinedCount: 2 },
    });
  });

  it("answers room-not-found for an unknown room", async () => {
    const client = await connectClient();

    client.sendJson({ event: "joinRoom", data: { roomId: "000000" } });

    expect(await client.nextMessage()).toEqual({
      event: "error",
      data: { code: "room-not-found" },
    });
  });

  it("answers room-full when all seats are taken", async () => {
    const { roomId } = await createRoom(2);
    (await connectClient()).sendJson({ event: "joinRoom", data: { roomId } });
    const lateGuest = await connectClient();

    lateGuest.sendJson({ event: "joinRoom", data: { roomId } });

    expect(await lateGuest.nextMessage()).toEqual({
      event: "error",
      data: { code: "room-full" },
    });
  });

  it("does not let a seated player create or join another room", async () => {
    const { creator } = await createRoom(2);

    creator.sendJson({ event: "createRoom", data: { playerCount: 4 } });

    expect(await creator.nextMessage()).toEqual({
      event: "error",
      data: { code: "already-in-room" },
    });
  });

  async function startGame(): Promise<{
    first: TestClient;
    second: TestClient;
  }> {
    const { creator: first, roomId } = await createRoom(2);
    const second = await connectClient();
    second.sendJson({ event: "joinRoom", data: { roomId } });
    await second.nextMessage();
    await first.nextMessage();

    return { first, second };
  }

  it("refuses a move from a player who is not in a room", async () => {
    const client = await connectClient();

    client.sendJson({ event: "move", data: { x: 4, y: 7 } });

    expect(await client.nextMessage()).toEqual({
      event: "error",
      data: { code: "not-in-room" },
    });
  });

  it("refuses a move before every player has joined", async () => {
    const { creator } = await createRoom(2);

    creator.sendJson({ event: "move", data: { x: 4, y: 7 } });

    expect(await creator.nextMessage()).toEqual({
      event: "error",
      data: { code: "game-not-started" },
    });
  });

  it("refuses a move when it is not the player turn", async () => {
    const { second } = await startGame();

    second.sendJson({ event: "move", data: { x: 4, y: 1 } });

    expect(await second.nextMessage()).toEqual({
      event: "error",
      data: { code: "not-your-turn" },
    });
  });

  it("refuses an illegal move and keeps the game as it was", async () => {
    const { first } = await startGame();

    first.sendJson({ event: "move", data: { x: 0, y: 0 } });

    expect(await first.nextMessage()).toEqual({
      event: "error",
      data: { code: "illegal-move" },
    });
  });

  it("sends the new state to every player after a move", async () => {
    const { first, second } = await startGame();

    first.sendJson({ event: "move", data: { x: 4, y: 7 } });

    for (const client of [first, second]) {
      const message = await client.nextMessage();
      expect(message.event === "roomState" && message.data.game).toMatchObject({
        turn: 1,
        players: [{ position: { x: 4, y: 7 } }, {}],
      });
    }
  });

  it("sends the new state to every player after a wall", async () => {
    const { first, second } = await startGame();

    first.sendJson({
      event: "placeWall",
      data: { x: 3, y: 3, direction: "horizontal" },
    });

    for (const client of [first, second]) {
      const message = await client.nextMessage();
      expect(message.event === "roomState" && message.data.game).toMatchObject({
        turn: 1,
        walls: [{ x: 3, y: 3, direction: "horizontal", owner: 0 }],
      });
    }
  });

  async function playUntilFirstPlayerWins(
    first: TestClient,
    second: TestClient,
  ): Promise<ServerMessage> {
    const lastRow = 8;
    let lastMessage: ServerMessage | undefined;

    for (let step = 1; step <= lastRow; step += 1) {
      first.sendJson({ event: "move", data: { x: 4, y: lastRow - step } });
      lastMessage = await first.nextMessage();
      await second.nextMessage();
      if (step < lastRow) {
        second.sendJson({ event: "move", data: { x: 3, y: step - 1 } });
        await first.nextMessage();
        await second.nextMessage();
      }
    }

    if (!lastMessage) {
      throw new Error("No move was played");
    }

    return lastMessage;
  }

  it("plays a whole game until the first player wins", async () => {
    const { first, second } = await startGame();

    const lastMessage = await playUntilFirstPlayerWins(first, second);

    expect(
      lastMessage.event === "roomState" && lastMessage.data.game.winner,
    ).toBe(0);
  });

  it("refuses moves after the game is over", async () => {
    const { first, second } = await startGame();
    await playUntilFirstPlayerWins(first, second);

    second.sendJson({ event: "move", data: { x: 3, y: 8 } });

    expect(await second.nextMessage()).toEqual({
      event: "error",
      data: { code: "game-over" },
    });
  });

  function seatsOf(message: ServerMessage): unknown {
    return message.event === "roomState" ? message.data.seats : message;
  }

  describe("finding a game", () => {
    const FIND_GAME = { event: "findGame", data: { playerCount: 2 } };

    it("tells a lone player that the search has started", async () => {
      const client = await connectClient();

      client.sendJson(FIND_GAME);

      expect(await client.nextMessage()).toEqual({
        event: "searching",
        data: { playerCount: 2 },
      });
    });

    it("seats two searching players in one room", async () => {
      const first = await connectClient();
      const second = await connectClient();

      first.sendJson(FIND_GAME);
      await first.nextMessage();
      second.sendJson(FIND_GAME);
      const firstState = await first.nextMessage();
      const secondState = await second.nextMessage();

      expect(firstState).toMatchObject({
        event: "roomState",
        data: { seat: 0, joinedCount: 2, roomCode: null },
      });
      expect(secondState).toMatchObject({
        event: "roomState",
        data: { seat: 1, joinedCount: 2 },
      });
      expect(firstState.event === "roomState" && firstState.data.roomId).toBe(
        secondState.event === "roomState" && secondState.data.roomId,
      );
    });

    it("gives each player a different token", async () => {
      const first = await connectClient();
      const second = await connectClient();

      first.sendJson(FIND_GAME);
      await first.nextMessage();
      second.sendJson(FIND_GAME);
      const firstState = await first.nextMessage();
      const secondState = await second.nextMessage();

      expect(
        firstState.event === "roomState" && firstState.data.playerToken,
      ).not.toBe(
        secondState.event === "roomState" && secondState.data.playerToken,
      );
    });

    it("does not pair a player who left the search", async () => {
      const leaver = await connectClient();
      leaver.sendJson(FIND_GAME);
      await leaver.nextMessage();
      leaver.close();
      await new Promise((resolve) => setTimeout(resolve, 100));
      const next = await connectClient();

      next.sendJson(FIND_GAME);

      expect(await next.nextMessage()).toMatchObject({ event: "searching" });
    });

    it("refuses a player who is already searching", async () => {
      const client = await connectClient();
      client.sendJson(FIND_GAME);
      await client.nextMessage();

      client.sendJson(FIND_GAME);

      expect(await client.nextMessage()).toEqual({
        event: "error",
        data: { code: "already-in-room" },
      });
    });

    it("refuses a player who is already in a room", async () => {
      const { creator } = await createRoom(2);

      creator.sendJson(FIND_GAME);

      expect(await creator.nextMessage()).toEqual({
        event: "error",
        data: { code: "already-in-room" },
      });
    });

    it("lets the matched players play", async () => {
      const first = await connectClient();
      const second = await connectClient();
      first.sendJson(FIND_GAME);
      await first.nextMessage();
      second.sendJson(FIND_GAME);
      await first.nextMessage();
      await second.nextMessage();

      first.sendJson({ event: "move", data: { x: 4, y: 7 } });

      expect(await second.nextMessage()).toMatchObject({ event: "roomState" });
    });
  });

  describe("rejoining", () => {
    function playerTokenOf(message: ServerMessage): string {
      if (message.event !== "roomState") {
        throw new Error(`Expected roomState, got ${message.event}`);
      }

      return message.data.playerToken;
    }

    async function joinAsGuest(roomId: string) {
      const guest = await connectClient();
      guest.sendJson({ event: "joinRoom", data: { roomId } });
      const playerToken = playerTokenOf(await guest.nextMessage());

      return { guest, playerToken };
    }

    it("sends every player a different token", async () => {
      const { creator, roomId } = await createRoom(2);
      const { playerToken } = await joinAsGuest(roomId);

      expect(playerToken).not.toBe(playerTokenOf(await creator.nextMessage()));
    });

    it("gives the old seat back and shows the player online again", async () => {
      const { creator, roomId } = await createRoom(2);
      const { guest, playerToken } = await joinAsGuest(roomId);
      await creator.nextMessage();
      guest.close();
      await creator.nextMessage();
      const returning = await connectClient();

      returning.sendJson({
        event: "rejoinRoom",
        data: { roomId, playerToken },
      });

      const message = await returning.nextMessage();
      expect(message.event === "roomState" && message.data.seat).toBe(1);
      expect(seatsOf(message)).toEqual(["online", "online"]);
      expect(seatsOf(await creator.nextMessage())).toEqual([
        "online",
        "online",
      ]);
    });

    it("refuses a wrong token", async () => {
      const { roomId } = await createRoom(2);
      const stranger = await connectClient();

      stranger.sendJson({
        event: "rejoinRoom",
        data: { roomId, playerToken: "wrong" },
      });

      expect(await stranger.nextMessage()).toEqual({
        event: "error",
        data: { code: "invalid-token" },
      });
    });

    it("answers room-not-found for an unknown room", async () => {
      const client = await connectClient();

      client.sendJson({
        event: "rejoinRoom",
        data: { roomId: "a".repeat(16), playerToken: "token" },
      });

      expect(await client.nextMessage()).toEqual({
        event: "error",
        data: { code: "room-not-found" },
      });
    });

    it("does not let a seated player rejoin", async () => {
      const { creator, roomId } = await createRoom(2);

      creator.sendJson({
        event: "rejoinRoom",
        data: { roomId, playerToken: "token" },
      });

      expect(await creator.nextMessage()).toEqual({
        event: "error",
        data: { code: "already-in-room" },
      });
    });

    it("replaces the old connection of the same seat", async () => {
      const { creator, roomId } = await createRoom(2);
      const { guest, playerToken } = await joinAsGuest(roomId);
      await creator.nextMessage();
      const secondTab = await connectClient();

      secondTab.sendJson({
        event: "rejoinRoom",
        data: { roomId, playerToken },
      });

      const message = await secondTab.nextMessage();
      expect(message.event === "roomState" && message.data.seat).toBe(1);
      expect(await guest.waitUntilClosed()).toBe(SEAT_TAKEN_CLOSE_CODE);
      expect(seatsOf(await creator.nextMessage())).toEqual([
        "online",
        "online",
      ]);
    });
  });

  describe("empty rooms", () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    function spyOnCleaner(method: "scheduleRemoval" | "cancelRemoval") {
      return vi.spyOn(app.get(EmptyRoomCleaner), method);
    }

    it("plans to remove a room when the last player leaves", async () => {
      const scheduleRemoval = spyOnCleaner("scheduleRemoval");
      const { creator, roomId } = await createRoom(2);

      creator.close();

      await vi.waitFor(() =>
        expect(scheduleRemoval).toHaveBeenCalledWith(roomId),
      );
      expect(app.get(RoomsService).findRoom(roomId)).toBeDefined();
    });

    it("does not plan to remove a room while a player is still in it", async () => {
      const scheduleRemoval = spyOnCleaner("scheduleRemoval");
      const { first, second } = await startGame();

      second.close();
      await first.nextMessage();

      expect(scheduleRemoval).not.toHaveBeenCalled();
    });

    it("cancels the removal when a player comes back", async () => {
      const cancelRemoval = spyOnCleaner("cancelRemoval");
      const creator = await connectClient();
      creator.sendJson({ event: "createRoom", data: { playerCount: 2 } });
      const created = await creator.nextMessage();
      if (created.event !== "roomState") {
        throw new Error(`Expected roomState, got ${created.event}`);
      }
      const { roomId, playerToken } = created.data;
      creator.close();
      await creator.waitUntilClosed();
      cancelRemoval.mockClear();
      const returning = await connectClient();

      returning.sendJson({
        event: "rejoinRoom",
        data: { roomId, playerToken },
      });
      await returning.nextMessage();

      expect(cancelRemoval).toHaveBeenCalledWith(roomId);
    });
  });

  describe("seat statuses", () => {
    it("shows the creator as online and the other seat as empty", async () => {
      const client = await connectClient();

      client.sendJson({ event: "createRoom", data: { playerCount: 2 } });

      expect(seatsOf(await client.nextMessage())).toEqual(["online", "empty"]);
    });

    it("shows everyone online after the second player joins", async () => {
      const { creator, roomId } = await createRoom(2);
      const guest = await connectClient();

      guest.sendJson({ event: "joinRoom", data: { roomId } });

      expect(seatsOf(await guest.nextMessage())).toEqual(["online", "online"]);
      expect(seatsOf(await creator.nextMessage())).toEqual([
        "online",
        "online",
      ]);
    });

    it("shows a player who left as offline to the others", async () => {
      const { first, second } = await startGame();

      second.close();

      expect(seatsOf(await first.nextMessage())).toEqual(["online", "offline"]);
    });

    it("lists every seat in a room for four players", async () => {
      const { creator, roomId } = await createRoom(4);
      const guest = await connectClient();
      guest.sendJson({ event: "joinRoom", data: { roomId } });
      await guest.nextMessage();

      expect(seatsOf(await creator.nextMessage())).toEqual([
        "online",
        "online",
        "empty",
        "empty",
      ]);
    });
  });

  it.each([
    {
      name: "text that is not JSON",
      send: (client: TestClient) => client.sendText("hello"),
    },
    {
      name: "a message with an unknown event",
      send: (client: TestClient) => client.sendJson({ event: "fly", data: {} }),
    },
    {
      name: "a room code with letters",
      send: (client: TestClient) =>
        client.sendJson({ event: "joinRoom", data: { roomId: "12ab56" } }),
    },
  ])("answers invalid-message to $name", async ({ send }) => {
    const client = await connectClient();

    send(client);

    expect(await client.nextMessage()).toEqual({
      event: "error",
      data: { code: "invalid-message" },
    });
  });
});
