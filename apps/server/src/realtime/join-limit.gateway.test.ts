import "reflect-metadata";

import type { INestApplication } from "@nestjs/common";
import { WsAdapter } from "@nestjs/platform-ws";
import { Test } from "@nestjs/testing";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AppModule } from "../app.module.js";
import { GAME_SOCKET_PATH } from "./game.gateway.js";
import { TestClient } from "./test-client.js";

const GUESSES_BEFORE_BLOCK = 10;

describe("GameGateway join limit", () => {
  let app: INestApplication;
  let client: TestClient;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    app.useWebSocketAdapter(new WsAdapter(app));
    await app.listen(0);
    const address = (await app.getUrl()).replace("[::1]", "localhost");
    client = await TestClient.connect(
      `${address.replace("http", "ws")}${GAME_SOCKET_PATH}`,
    );
  });

  afterAll(async () => {
    client.close();
    await app.close();
  });

  it("blocks an address that keeps guessing codes", async () => {
    const guess = { event: "joinRoom", data: { roomId: "000000" } };

    for (let attempt = 0; attempt < GUESSES_BEFORE_BLOCK; attempt += 1) {
      client.sendJson(guess);
      expect(await client.nextMessage()).toMatchObject({
        data: { code: "room-not-found" },
      });
    }
    client.sendJson(guess);

    expect(await client.nextMessage()).toEqual({
      event: "error",
      data: { code: "too-many-attempts" },
    });
  });
});
