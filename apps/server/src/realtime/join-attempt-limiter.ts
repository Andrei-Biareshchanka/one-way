const MAX_FAILED_ATTEMPTS = 10;
const ATTEMPT_WINDOW_MS = 10 * 60 * 1000;

export class JoinAttemptLimiter {
  private readonly failuresByAddress = new Map<string, number[]>();

  constructor(private readonly now: () => number = Date.now) {}

  isBlocked(address: string): boolean {
    return this.recentFailures(address).length >= MAX_FAILED_ATTEMPTS;
  }

  recordFailure(address: string): void {
    this.forgetExpired();
    this.failuresByAddress.set(address, [
      ...this.recentFailures(address),
      this.now(),
    ]);
  }

  private recentFailures(address: string): number[] {
    const cutoff = this.now() - ATTEMPT_WINDOW_MS;

    return (this.failuresByAddress.get(address) ?? []).filter(
      (time) => time > cutoff,
    );
  }

  private forgetExpired(): void {
    for (const address of this.failuresByAddress.keys()) {
      if (this.recentFailures(address).length === 0) {
        this.failuresByAddress.delete(address);
      }
    }
  }
}
