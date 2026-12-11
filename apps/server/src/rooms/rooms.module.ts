import { Module } from "@nestjs/common";

import { EmptyRoomCleaner } from "./empty-room-cleaner.js";
import { RoomsService } from "./rooms.service.js";

@Module({
  providers: [RoomsService, EmptyRoomCleaner],
  exports: [RoomsService, EmptyRoomCleaner],
})
export class RoomsModule {}
