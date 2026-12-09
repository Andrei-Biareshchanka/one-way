import { Module } from "@nestjs/common";

import { HealthController } from "./health/health.controller.js";
import { RealtimeModule } from "./realtime/realtime.module.js";
import { RoomsModule } from "./rooms/rooms.module.js";

@Module({
  imports: [RoomsModule, RealtimeModule],
  controllers: [HealthController],
})
export class AppModule {}
