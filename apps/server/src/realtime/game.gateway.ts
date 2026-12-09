import { Logger } from "@nestjs/common";
import {
  type OnGatewayConnection,
  type OnGatewayDisconnect,
  WebSocketGateway,
} from "@nestjs/websockets";

export const GAME_SOCKET_PATH = "/ws";

@WebSocketGateway({ path: GAME_SOCKET_PATH })
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(GameGateway.name);

  handleConnection(): void {
    this.logger.log("Client connected");
  }

  handleDisconnect(): void {
    this.logger.log("Client disconnected");
  }
}
