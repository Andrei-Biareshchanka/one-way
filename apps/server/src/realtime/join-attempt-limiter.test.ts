import { describe, expect, it } from "vitest";

import { JoinAttemptLimiter } from "./join-attempt-limiter.js";

const ADDRESS = "203.0.113.5";
const OTHER_ADDRESS = "198.51.100.7";
const TEN_MINUTES_MS = 10 * 60 * 1000;

function recordFailures(limiter: JoinAttemptLimiter, count: number): void {
  for (let attempt = 0; attempt < count; attempt += 1) {
    limiter.recordFailure(ADDRESS);
  }
}

describe("JoinAttemptLimiter", () => {
  it("lets an address with few failures continue", () => {
    const limiter = new JoinAttemptLimiter();

    recordFailures(limiter, 9);

    expect(limiter.isBlocked(ADDRESS)).toBe(false);
  });

  it("blocks an address after ten failures", () => {
    const limiter = new JoinAttemptLimiter();

    recordFailures(limiter, 10);

    expect(limiter.isBlocked(ADDRESS)).toBe(true);
  });

  it("does not block other addresses", () => {
    const limiter = new JoinAttemptLimiter();

    recordFailures(limiter, 10);

    expect(limiter.isBlocked(OTHER_ADDRESS)).toBe(false);
  });

  it("forgets failures after ten minutes", () => {
    let time = 0;
    const limiter = new JoinAttemptLimiter(() => time);
    recordFailures(limiter, 10);

    time = TEN_MINUTES_MS + 1;

    expect(limiter.isBlocked(ADDRESS)).toBe(false);
  });
});
