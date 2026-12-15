import {
  type Mock,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  type HeartbeatClient,
  HEARTBEAT_INTERVAL_MS,
  HeartbeatMonitor,
} from "./heartbeat-monitor.js";

interface FakeClient extends HeartbeatClient {
  ping: Mock<() => void>;
  terminate: Mock<() => void>;
  answerPing(): void;
}

function createFakeClient(): FakeClient {
  let pongListener = () => {};

  return {
    ping: vi.fn(),
    terminate: vi.fn(),
    on: (_event, listener) => {
      pongListener = listener;
    },
    answerPing: () => pongListener(),
  };
}

describe("HeartbeatMonitor", () => {
  let monitor: HeartbeatMonitor;

  beforeEach(() => {
    vi.useFakeTimers();
    monitor = new HeartbeatMonitor();
  });

  afterEach(() => {
    monitor.onModuleDestroy();
    vi.useRealTimers();
  });

  it("pings a watched client", () => {
    const client = createFakeClient();
    monitor.watch(client);

    vi.advanceTimersByTime(HEARTBEAT_INTERVAL_MS);

    expect(client.ping).toHaveBeenCalledOnce();
  });

  it("keeps a client that answers", () => {
    const client = createFakeClient();
    monitor.watch(client);

    vi.advanceTimersByTime(HEARTBEAT_INTERVAL_MS);
    client.answerPing();
    vi.advanceTimersByTime(HEARTBEAT_INTERVAL_MS);

    expect(client.terminate).not.toHaveBeenCalled();
    expect(client.ping).toHaveBeenCalledTimes(2);
  });

  it("closes a client that does not answer", () => {
    const client = createFakeClient();
    monitor.watch(client);

    vi.advanceTimersByTime(HEARTBEAT_INTERVAL_MS * 2);

    expect(client.terminate).toHaveBeenCalledOnce();
  });

  it("stops checking a forgotten client", () => {
    const client = createFakeClient();
    monitor.watch(client);
    monitor.forget(client);

    vi.advanceTimersByTime(HEARTBEAT_INTERVAL_MS * 2);

    expect(client.ping).not.toHaveBeenCalled();
    expect(client.terminate).not.toHaveBeenCalled();
  });

  it("stops the timer when the module is destroyed", () => {
    const client = createFakeClient();
    monitor.watch(client);

    monitor.onModuleDestroy();
    vi.advanceTimersByTime(HEARTBEAT_INTERVAL_MS);

    expect(client.ping).not.toHaveBeenCalled();
  });
});
