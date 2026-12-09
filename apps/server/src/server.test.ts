import "reflect-metadata";

import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { WsAdapter } from "@nestjs/platform-ws";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import WebSocket from "ws";

import { AppModule } from "./app.module.js";
import { GAME_SOCKET_PATH } from "./realtime/game.gateway.js";

function waitForOpen(socket: WebSocket): Promise<void> {
  return new Promise((resolve, reject) => {
    socket.once("open", resolve);
    socket.once("error", reject);
  });
}

describe("server", () => {
  let app: INestApplication;
  let address: string;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    app.useWebSocketAdapter(new WsAdapter(app));
    await app.listen(0);
    address = (await app.getUrl()).replace("[::1]", "localhost");
  });

  afterAll(() => app.close());

  it("answers the health check", async () => {
    const response = await fetch(`${address}/health`);

    expect(await response.json()).toEqual({ status: "ok", rooms: 0 });
  });

  it("accepts a WebSocket connection", async () => {
    const socket = new WebSocket(
      `${address.replace("http", "ws")}${GAME_SOCKET_PATH}`,
    );

    await waitForOpen(socket);

    expect(socket.readyState).toBe(WebSocket.OPEN);
    socket.close();
  });
});
