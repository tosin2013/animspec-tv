# Implementation Plan: Playout clock

**Branch**: `003-playout-clock` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

## Summary

Schedule types and a validator, and one pure function that maps (channel, schedule, time) to what
is airing, using integer frame arithmetic from roadmap C-05.

## Technical Context

**Language/Version**: TypeScript run directly by Node.js 24 | **I/O**: none
**Testing**: `node:test` with fixed times (no clock needed; `FakeClock` optional)
**Constraints**: no new dependencies; pure functions; integer frame arithmetic, with
`Math.floor` and `Math.ceil` only at the edges

## Constitution Check

I roadmap item 003 ✓ · II owner merges ✓ · III one PR with tests ✓ · IV no dependency change ✓ ·
V offline, deterministic tests ✓ · VI no planning files or CI touched ✓ · VII nothing visual ✓

## Design notes

- `epochMs = Date.parse(channel.epoch)`; `F = Math.floor((nowMs − epochMs) × fps / 1000)`.
- Walk the entries once to find the one containing `F mod L`. Schedules are short (tens of
  entries), so no index is needed.
- The next boundary frame is `F − (F mod L) + entryEnd`. Its time is
  `epochMs + Math.ceil(nextFrame × 1000 / fps)`, and `msToNext` is that time minus `nowMs`.

## Project Structure

```text
src/playout/schedule.ts      (types, parseSchedule)
src/playout/nowPlaying.ts    (nowPlaying)
test/playout-schedule.test.ts
test/playout-now.test.ts
```
