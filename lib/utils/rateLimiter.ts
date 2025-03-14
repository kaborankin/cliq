export class RateLimiter {
  private tokens: number;
  private lastRefill: number;
  private waiting: Array<() => void> = [];

  constructor(
    private readonly limit: number,
    private readonly interval: number
  ) {
    this.tokens = limit;
    this.lastRefill = Date.now();
  }

  private refill() {
    const now = Date.now();
    const timePassed = now - this.lastRefill;
    const newTokens = Math.floor((timePassed / this.interval) * this.limit);
    
    if (newTokens > 0) {
      this.tokens = Math.min(this.limit, this.tokens + newTokens);
      this.lastRefill = now;
    }
  }

  async acquire(): Promise<void> {
    this.refill();

    if (this.tokens > 0) {
      this.tokens--;
      return Promise.resolve();
    }

    return new Promise<void>(resolve => {
      this.waiting.push(resolve);
      // Set a maximum wait time of 5 seconds
      setTimeout(() => {
        const index = this.waiting.indexOf(resolve);
        if (index > -1) {
          this.waiting.splice(index, 1);
          resolve();
        }
      }, 5000);
    });
  }

  release(): void {
    this.refill();
    
    while (this.waiting.length > 0 && this.tokens > 0) {
      const resolve = this.waiting.shift();
      if (resolve) {
        this.tokens--;
        resolve();
      }
    }
  }
}
