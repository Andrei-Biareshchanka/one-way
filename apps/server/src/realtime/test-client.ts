import type { ServerMessage } from "@one-way/core";
import WebSocket from "ws";

export class TestClient {
  private readonly inbox: ServerMessage[] = [];
  private readonly waiting: ((message: ServerMessage) => void)[] = [];

  private constructor(private readonly socket: WebSocket) {
    socket.on("message", (data) => this.receive(JSON.parse(data.toString())));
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

  waitUntilClosed(): Promise<void> {
    if (this.socket.readyState === WebSocket.CLOSED) {
      return Promise.resolve();
    }

    return new Promise((resolve) => this.socket.once("close", () => resolve()));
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
