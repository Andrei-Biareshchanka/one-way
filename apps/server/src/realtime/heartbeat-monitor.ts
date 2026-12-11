import { Injectable, Logger, type OnModuleDestroy } from "@nestjs/common";

export const HEARTBEAT_INTERVAL_MS = 10_000;

export interface HeartbeatClient {
  ping(): void;
  terminate(): void;
  on(event: "pong", listener: () => void): unknown;
}

@Injectable()
export class HeartbeatMonitor implements OnModuleDestroy {
  private readonly logger = new Logger(HeartbeatMonitor.name);
  private readonly hasAnswered = new Map<HeartbeatClient, boolean>();
  private timer: NodeJS.Timeout | null = null;

  watch(client: HeartbeatClient): void {
    this.hasAnswered.set(client, true);
    client.on("pong", () => this.markAnswered(client));
    this.timer ??= setInterval(
      () => this.checkClients(),
      HEARTBEAT_INTERVAL_MS,
    );
  }

  forget(client: HeartbeatClient): void {
    this.hasAnswered.delete(client);
  }

  onModuleDestroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private markAnswered(client: HeartbeatClient): void {
    if (this.hasAnswered.has(client)) {
      this.hasAnswered.set(client, true);
    }
  }

  private checkClients(): void {
    for (const [client, hasAnswered] of this.hasAnswered) {
      if (!hasAnswered) {
        this.logger.warn("Closed a connection that stopped answering pings");
        this.forget(client);
        client.terminate();
        continue;
      }
      this.hasAnswered.set(client, false);
      client.ping();
    }
  }
}
