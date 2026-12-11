import { Module } from "@nestjs/common";

import { RoomsModule } from "../rooms/rooms.module.js";
import { GameGateway } from "./game.gateway.js";
import { HeartbeatMonitor } from "./heartbeat-monitor.js";

@Module({
  imports: [RoomsModule],
  providers: [GameGateway, HeartbeatMonitor],
})
export class RealtimeModule {}
