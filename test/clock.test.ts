import { test } from "node:test";
import assert from "node:assert/strict";
import { FakeClock, systemClock } from "../src/clock.ts";

test("FakeClock starts at the given value", () => {
  const clock = new FakeClock(1000);
  assert.equal(clock.now(), 1000);
});

test("FakeClock starts at 0 when no argument is given", () => {
  const clock = new FakeClock();
  assert.equal(clock.now(), 0);
});

test("advance and set update the time", () => {
  const clock = new FakeClock(1000);
  clock.advance(250);
  assert.equal(clock.now(), 1250);
  clock.set(5000);
  assert.equal(clock.now(), 5000);
});

test("advance throws RangeError for negative or non-finite input and leaves time unchanged", () => {
  const clock = new FakeClock(1000);
  assert.throws(() => clock.advance(-1), RangeError);
  assert.throws(() => clock.advance(Number.NaN), RangeError);
  assert.throws(() => clock.advance(Number.POSITIVE_INFINITY), RangeError);
  assert.throws(() => clock.advance(Number.NEGATIVE_INFINITY), RangeError);
  assert.equal(clock.now(), 1000);
});

test("set throws RangeError for non-finite input and leaves time unchanged", () => {
  const clock = new FakeClock(1000);
  assert.throws(() => clock.set(Number.NaN), RangeError);
  assert.throws(() => clock.set(Number.POSITIVE_INFINITY), RangeError);
  assert.throws(() => clock.set(Number.NEGATIVE_INFINITY), RangeError);
  assert.equal(clock.now(), 1000);
});

test("systemClock now returns finite, non-decreasing epoch milliseconds", () => {
  const first = systemClock.now();
  const second = systemClock.now();
  assert.ok(Number.isFinite(first));
  assert.ok(Number.isFinite(second));
  assert.ok(second >= first);
});
