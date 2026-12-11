import type { ServerMessage } from "@one-way/core";
import WebSocket from "ws";

export class TestClient {
  private readonly inbox: ServerMessage[] = [];
  private readonly waiting: ((message: ServerMessage) => void)[] = [];
  private closeCode: number | null = null;

  private constructor(private readonly socket: WebSocket) {
    socket.on("message", (data) => this.receive(JSON.parse(data.toString())));
    socket.on("close", (code) => {
      this.closeCode = code;
    });
  }

  static async connect(url: string): Promise<TestClient> {
    const socket = new WebSocket(url);
    await new Promise<void>((resolve, reject) => {
      socket.once("open", resolve);
      socket.once("error", reject);
    });

    return new TestClient(socket);
  }

  sendJson(value: unknown): void {
    this.socket.send(JSON.stringify(value));
  }

  sendText(text: string): void {
    this.socket.send(text);
  }

  nextMessage(): Promise<ServerMessage> {
    const message = this.inbox.shift();
    if (message) {
      return Promise.resolve(message);
    }

    return new Promise((resolve) => this.waiting.push(resolve));
  }

  waitUntilClosed(): Promise<number> {
    if (this.closeCode !== null) {
      return Promise.resolve(this.closeCode);
    }

    return new Promise((resolve) => this.socket.once("close", resolve));
  }

  close(): void {
    this.socket.close();
  }

  private receive(message: ServerMessage): void {
    const resolve = this.waiting.shift();
    if (resolve) {
      resolve(message);
      return;
    }
    this.inbox.push(message);
  }
}
