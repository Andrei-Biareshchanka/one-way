import type { WebSocket } from "ws";

import type { Seating } from "../rooms/room-results.js";

export interface SeatedClient {
  client: WebSocket;
  seat: number;
}

export class SeatRegistry {
  private readonly seatingByClient = new Map<WebSocket, Seating>();
  private readonly clientsByRoom = new Map<string, Set<WebSocket>>();

  find(client: WebSocket): Seating | undefined {
    return this.seatingByClient.get(client);
  }

  seat(client: WebSocket, seating: Seating): void {
    this.seatingByClient.set(client, seating);
    const clients = this.clientsByRoom.get(seating.roomId) ?? new Set();
    clients.add(client);
    this.clientsByRoom.set(seating.roomId, clients);
  }

  release(client: WebSocket): Seating | undefined {
    const seating = this.seatingByClient.get(client);
    if (!seating) {
      return undefined;
    }
    this.seatingByClient.delete(client);
    this.forgetClientInRoom(client, seating.roomId);

    return seating;
  }

  findClient(seating: Seating): WebSocket | undefined {
    return this.clientsInRoom(seating.roomId).find(
      ({ seat }) => seat === seating.seat,
    )?.client;
  }

  clientsInRoom(roomId: string): SeatedClient[] {
    const clients = this.clientsByRoom.get(roomId) ?? [];

    return [...clients].flatMap((client) => {
      const seating = this.seatingByClient.get(client);

      return seating ? [{ client, seat: seating.seat }] : [];
    });
  }

  private forgetClientInRoom(client: WebSocket, roomId: string): void {
    const clients = this.clientsByRoom.get(roomId);
    clients?.delete(client);
    if (clients?.size === 0) {
      this.clientsByRoom.delete(roomId);
    }
  }
}
