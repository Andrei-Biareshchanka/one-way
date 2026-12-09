import "reflect-metadata";

import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { WsAdapter } from "@nestjs/platform-ws";

import { AppModule } from "./app.module.js";
import { GAME_SOCKET_PATH } from "./realtime/game.gateway.js";

const DEFAULT_PORT = 3001;

const logger = new Logger("Bootstrap");

async function startServer(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.useWebSocketAdapter(new WsAdapter(app));

  const port = Number(process.env.PORT ?? DEFAULT_PORT);
  await app.listen(port);
  logger.log(
    `Server listening on http://localhost:${port}, WebSocket: ${GAME_SOCKET_PATH}`,
  );
}

function reportStartFailure(error: unknown): void {
  const reason = error instanceof Error ? error.message : String(error);
  logger.error(
    `Server failed to start: ${reason}`,
    error instanceof Error ? error.stack : undefined,
  );
  process.exitCode = 1;
}

startServer().catch(reportStartFailure);
