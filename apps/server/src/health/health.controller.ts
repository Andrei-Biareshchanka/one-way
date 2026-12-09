import { Controller, Get, Inject } from "@nestjs/common";

import { RoomsService } from "../rooms/rooms.service.js";

interface HealthReport {
  status: "ok";
  rooms: number;
}

@Controller("health")
export class HealthController {
  constructor(@Inject(RoomsService) private readonly rooms: RoomsService) {}

  @Get()
  getHealth(): HealthReport {
    return { status: "ok", rooms: this.rooms.countRooms() };
  }
}
