/** A source of the current time, in epoch milliseconds. */
export interface Clock {
  now(): number;
}

/** The real wall clock, backed by `Date.now()`. */
export const systemClock: Clock = {
  now(): number {
    return Date.now();
  },
};

/** A clock whose time is set manually, so tests can control the instant. */
export class FakeClock implements Clock {
  #time: number;

  constructor(start = 0) {
    this.#time = start;
  }

  now(): number {
    return this.#time;
  }

  set(ms: number): void {
    if (!Number.isFinite(ms)) {
      throw new RangeError("set() requires a finite number of milliseconds");
    }
    this.#time = ms;
  }

  advance(ms: number): void {
    if (!Number.isFinite(ms) || ms < 0) {
      throw new RangeError("advance() requires a non-negative finite number of milliseconds");
    }
    this.#time += ms;
  }
}
