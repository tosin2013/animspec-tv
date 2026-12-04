# Feature Specification: Playout clock

**Feature Branch**: `003-playout-clock`

**Created**: 2026-12-04

**Status**: Draft

**Input**: Roadmap item 003. Given a channel, its schedule and the time, say what is on: which
item, which frame of it, and how long until the next item. Schedules loop; gaps air filler. Pure
functions only. Builds on the clock (001) and the channel registry (002).

## User Scenarios & Testing *(mandatory)*

Examples below use a channel with `fps: 10` and `epoch: "2026-01-01T00:00:00.000Z"` (call its
time in milliseconds `E`), and the schedule `[A: 50 frames, B: 30 frames, gap: 20 frames]`, so
one loop is 100 frames (10 s).

### User Story 1 - Every viewer sees the same thing at the same moment (Priority: P1)

As the station, I compute what a channel is airing from the wall clock alone, so that every
viewer who tunes in at the same instant sees the same item and the same frame, and nothing has
to run while nobody watches (roadmap C-05).

**Why this priority**: Rendering (006), delivery (008) and break templates (004) all build on it.

**Independent Test**: Call `nowPlaying` with fixed times; no clock, timer or I/O is involved.

**Acceptance Scenarios**:

1. **Given** `nowMs = E`, **When** `nowPlaying(channel, schedule, nowMs)` runs, **Then** it
   returns `{kind: "item", item: A, position: 0, frameIndex: 0, framesToNext: 50, msToNext:
   5000}`.
2. **Given** `nowMs = E + 4999`, **Then** item A at `frameIndex: 49`, `framesToNext: 1`,
   `msToNext: 1`.
3. **Given** `nowMs = E + 5000`, **Then** item B (`position: 1`) at `frameIndex: 0`,
   `framesToNext: 30`, `msToNext: 3000`: an item starts exactly on its first frame.
4. **Given** `nowMs = E + 5050` (between frames), **Then** item B at `frameIndex: 0` and
   `msToNext: 2950`.
5. **Given** `nowMs = E + 10000` and `nowMs = E + 10000 + 3 × 10000`, **Then** both return item A
   at `frameIndex: 0`: the schedule loops forever.

---

### User Story 2 - Gaps and odd cases air filler, never an error (Priority: P1)

As a viewer, I always see something: when the schedule has a gap, is empty, or the channel
hasn't started yet, the channel airs filler, so that a missing programme never shows a broken
picture.

**Why this priority**: Lookahead (015) leaves gaps when generation is late; the result must be
filler, not a crash.

**Independent Test**: Call `nowPlaying` on gaps, an empty schedule and times before the epoch.

**Acceptance Scenarios**:

1. **Given** `nowMs = E + 8000` (inside the gap), **When** `nowPlaying` runs, **Then** it
   returns `{kind: "filler", reason: "gap", position: 2, frameIndex: 0, framesToNext: 20,
   msToNext: 2000}`.
2. **Given** an empty schedule, **When** `nowPlaying` runs at any time, **Then** it returns
   `{kind: "filler", reason: "empty", frameIndex: <frames since the epoch>, framesToNext: null,
   msToNext: null}`.
3. **Given** `nowMs = E − 1500` (before the epoch), **When** `nowPlaying` runs, **Then** it
   returns `{kind: "filler", reason: "before-epoch", frameIndex: 0, framesToNext: null,
   msToNext: 1500}`.
4. **Given** `nowMs` is `NaN` or infinite, **When** `nowPlaying` runs, **Then** it throws a
   `RangeError`.

---

### User Story 3 - A bad schedule is caught before it airs (Priority: P2)

As the owner, when a schedule is built (by hand, a break template or the generator), I get a
clear list of what is wrong with it, so that a bad item is left out instead of breaking playout.

**Independent Test**: Call `parseSchedule` with valid and invalid entries.

**Acceptance Scenarios**:

1. **Given** a valid list of items and gaps for a channel with `fps: 10`, **When**
   `parseSchedule(input, channel)` runs, **Then** `errors` is empty and `schedule` holds every
   entry in order.
2. **Given** an item whose `fps` is 30 on a channel with `fps: 10`, **When** parsed, **Then** that
   entry is left out and `errors` has one message that contains `fps`.
3. **Given** entries with `durationFrames` of `0`, `-5`, `2.5` and `"10"`, **When** parsed,
   **Then** each is left out with a message that contains `durationFrames`.
4. **Given** an input that is not an array, **When** parsed, **Then** `schedule` is empty and
   `errors` has exactly one message.

### Edge Cases

- A schedule whose only entries are gaps loops filler with `reason: "gap"`.
- Before the epoch, `before-epoch` wins even when the schedule is empty.
- `msToNext` is always at least 1 when it isn't `null`: when `nowMs` is exactly on an item
  boundary, the next boundary is a whole item away.
- Times far from the epoch (for example 10 years) give exact results: all frame arithmetic stays
  within safe integers.
- `nowPlaying` never changes its inputs, and calling it twice with the same arguments gives equal
  results.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `src/playout/schedule.ts` MUST export:
  - `interface ProgrammeItem { kind: "item"; id: string; source: string; durationFrames: number;
    fps: number; seed: number; licence: string }`;
  - `interface Gap { kind: "gap"; durationFrames: number }`;
  - `type ScheduleEntry = ProgrammeItem | Gap` and `type Schedule = readonly ScheduleEntry[]`.
- **FR-002**: Validation rules for `parseSchedule(input: unknown, channel: Pick<Channel, "fps">):
  { schedule: ScheduleEntry[]; errors: string[] }`:
  - `kind` is `"item"` or `"gap"`;
  - `durationFrames` is an integer from 1 to 2,592,000 (24 hours at 30 fps);
  - for items, `id` and `source` are non-empty strings, `fps` equals the channel's `fps`, `seed`
    is an integer from 0 to 4294967295, and `licence` is a non-empty string (roadmap C-06).
  Invalid entries are left out with one message each, starting with their position (`entries[2]`)
  and, for items with a usable `id`, the id. Order is kept. Unknown extra fields are ignored.
- **FR-003**: `src/playout/nowPlaying.ts` MUST export `nowPlaying(channel: Pick<Channel, "fps" |
  "epoch">, schedule: Schedule, nowMs: number): NowPlaying`, where `NowPlaying` is
  `{kind: "item"; item: ProgrammeItem; position: number; frameIndex: number; framesToNext:
  number; msToNext: number}` or `{kind: "filler"; reason: "gap" | "empty" | "before-epoch";
  position: number | null; frameIndex: number; framesToNext: number | null; msToNext: number |
  null}`.
- **FR-004**: The channel frame is `F = floor((nowMs − epochMs) × fps / 1000)` (roadmap C-05).
  The position in the loop is `F mod L`, where `L` is the sum of `durationFrames`; the entry
  containing that position is the one airing, and `frameIndex` is the offset into it.
  `msToNext` is the time from `nowMs` to the start of the next entry's first frame, rounded up to
  a whole millisecond.
- **FR-005**: `nowPlaying` is pure: no clock, timer, randomness or I/O. Callers pass
  `clock.now()`.
- **FR-006**: Tests MUST cover every acceptance scenario, each FR-002 rule with a rejection, and
  boundaries: the first and last frame of an item, the loop wrap, and a time 10 years after the
  epoch.
- **FR-007**: No dependency may be added or changed.

## Allowed paths

- `src/*`
- `test/*`

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `npm ci --offline && npm run typecheck && npm test` passes on a clean checkout.
- **SC-002**: Every acceptance scenario has a test that would fail if the expected values changed.

## Assumptions

- The scaffold (001) and the channel registry (002) are verified (the gate requires 002):
  `Channel` with `fps` and `epoch` comes from `src/channels/registry.ts`.
- Building schedules from break templates is 004; choosing filler content is 007 and 015. This
  item only says *that* filler airs and for how long.
