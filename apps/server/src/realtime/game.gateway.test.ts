import "reflect-metadata";

import type { INestApplication } from "@nestjs/common";
import { WsAdapter } from "@nestjs/platform-ws";
import { Test } from "@nestjs/testing";
import type { ServerMessage } from "@one-way/core";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import WebSocket from "ws";

import { AppModule } from "../app.module.js";
import { GAME_SOCKET_PATH } from "./game.gateway.js";

class TestClient {
  private readonly inbox: ServerMessage[] = [];
  private readonly waiting: ((message: ServerMessage) => void)[] = [];

  private constructor(private readonly socket: WebSocket) {
    socket.on("message", (data) => this.receive(JSON.parse(data.toString())));
  }

  static async connect(url: string): Promise<TestClient> {
    const socket = new WebSocket(url);
    await new Promise<void>((resolve, reject) => {
      socket.once("open", resolve);
      socket.once("error", reject);
    });

    return new TestClient(socket);
  }

  sendJson(value: unknown): void {
    this.socket.send(JSON.stringify(value));
  }

  sendText(text: string): void {
    this.socket.send(text);
  }

  nextMessage(): Promise<ServerMessage> {
    const message = this.inbox.shift();
    if (message) {
      return Promise.resolve(message);
    }

    return new Promise((resolve) => this.waiting.push(resolve));
  }

  close(): void {
    this.socket.close();
  }

  private receive(message: ServerMessage): void {
    const resolve = this.waiting.shift();
    if (resolve) {
      resolve(message);
      return;
    }
    this.inbox.push(message);
  }
}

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
      /^\d{6}$/,
    );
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
