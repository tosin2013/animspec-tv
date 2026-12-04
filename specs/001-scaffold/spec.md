# Feature Specification: Scaffold

**Feature Branch**: `001-scaffold`

**Created**: 2026-12-03

**Status**: Draft

**Input**: Roadmap item 001. The empty repository becomes a Node.js 24 server that starts, reports
its health and has its first test, plus the `Clock` every later item reads time from.
Dependencies, `tsconfig.json` and CI already exist from the planning pull request.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The server starts and reports its health (Priority: P1)

As an operator, I can start animspec-tv and ask whether it is healthy, so that I can run it and
monitor it from day one.

**Why this priority**: Every later item adds routes to this server.

**Independent Test**: Create the server in a test with a fake clock, listen on port 0, and call
`GET /healthz`.

**Acceptance Scenarios**:

1. **Given** a server created with a `FakeClock` set to `2026-12-03T00:00:00.000Z`, **When** a
   client calls `GET /healthz`, **Then** the response is `200`, `content-type` starts with
   `application/json`, and the body is `{"status":"ok","time":"2026-12-03T00:00:00.000Z"}`.
2. **Given** the same server, **When** the fake clock advances by 1500 ms and the client calls
   `GET /healthz` again, **Then** `time` is `2026-12-03T00:00:01.500Z`.
3. **Given** the running server, **When** a client calls any other path (for example
   `GET /nope`), **Then** the response is `404` with the JSON body `{"error":"not_found"}`.
4. **Given** the running server, **When** a client calls `POST /healthz`, **Then** the response is
   `405` with the JSON body `{"error":"method_not_allowed"}` and an `allow: GET` header.

---

### User Story 2 - Time comes from a clock that tests control (Priority: P1)

As a developer, I read the current time from a `Clock`, so that playout, rendering and
scheduling can be tested at any instant without waiting.

**Why this priority**: The whole service is driven by the wall clock (roadmap C-05); every later
item depends on controlling it in tests.

**Independent Test**: Use `FakeClock` and `systemClock` directly.

**Acceptance Scenarios**:

1. **Given** `new FakeClock(1000)`, **When** `now()` is called, **Then** it returns `1000`.
2. **Given** that clock, **When** `advance(250)` is called, **Then** `now()` returns `1250`;
   **When** `set(5000)` is called, **Then** `now()` returns `5000`.
3. **Given** a `FakeClock`, **When** `advance` is called with a negative or non-finite number,
   **Then** it throws a `RangeError` and the time is unchanged.
4. **Given** `systemClock`, **When** `now()` is called twice, **Then** both values are finite
   epoch milliseconds and the second is not smaller than the first.

### Edge Cases

- `new FakeClock()` with no argument starts at `0`.
- `src/main.ts` must not start listening when it is imported by a test: it listens only when run
  as the entry point (`import.meta.main`).
- The server must close cleanly (`server.close()`), so the test runner exits without
  `--forceExit`-style flags.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `src/clock.ts` MUST export `interface Clock { now(): number }` (epoch
  milliseconds), `const systemClock: Clock`, and `class FakeClock implements Clock` with
  `constructor(start = 0)`, `now()`, `set(ms: number)` and `advance(ms: number)`. `advance`
  throws `RangeError` for negative or non-finite input; `set` throws `RangeError` for non-finite
  input.
- **FR-002**: `src/server.ts` MUST export `createServer(options: { clock: Clock }): http.Server`
  (from `node:http`), not yet listening.
- **FR-003**: `GET /healthz` MUST return `200` and `{"status":"ok","time":<ISO 8601 of
  clock.now()>}`; other methods on `/healthz` return `405` with `allow: GET`; unknown paths
  return `404` `{"error":"not_found"}`. All responses are JSON
  (`application/json; charset=utf-8`).
- **FR-004**: `src/main.ts` MUST start the server with `systemClock` on `PORT` (default `8080`)
  and `HOST` (default `0.0.0.0`) when run directly, so `npm start` works.
- **FR-005**: Only erasable TypeScript syntax (roadmap C-01); relative imports end in `.ts`.
- **FR-006**: The project MUST include tests of its own under `test/`, named `*.test.ts`, and
  `npm run typecheck && npm test` MUST pass.
- **FR-007**: No dependency may be added or changed (`package.json` and `package-lock.json` are
  outside this item).

## Allowed paths

- `src/*`
- `test/*`

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `npm ci --offline && npm run typecheck && npm test` passes on a clean checkout.
- **SC-002**: The test run exits by itself in under 10 seconds.

## Assumptions

- Node.js 24 and the dependencies in `package.json` (approved in the planning pull request).
