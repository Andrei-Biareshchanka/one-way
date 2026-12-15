import type { PlayerCount } from "@one-way/core";

export class Matchmaker<Client> {
  private readonly waitingByPlayerCount = new Map<PlayerCount, Client[]>();

  isWaiting(client: Client): boolean {
    return [...this.waitingByPlayerCount.values()].some((waiting) =>
      waiting.includes(client),
    );
  }

  enqueue(client: Client, playerCount: PlayerCount): Client[] | null {
    const waiting = [
      ...(this.waitingByPlayerCount.get(playerCount) ?? []),
      client,
    ];
    if (waiting.length < playerCount) {
      this.waitingByPlayerCount.set(playerCount, waiting);
      return null;
    }
    this.waitingByPlayerCount.delete(playerCount);

    return waiting;
  }

  cancel(client: Client): void {
    for (const [playerCount, waiting] of this.waitingByPlayerCount) {
      const remaining = waiting.filter((other) => other !== client);
      if (remaining.length === 0) {
        this.waitingByPlayerCount.delete(playerCount);
      } else {
        this.waitingByPlayerCount.set(playerCount, remaining);
      }
    }
  }
}
