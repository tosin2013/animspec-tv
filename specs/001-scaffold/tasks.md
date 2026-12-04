# Tasks: Scaffold

**Input**: `specs/001-scaffold/` (spec.md, plan.md)

- [ ] T001 [US2] Create `src/clock.ts`: `Clock`, `systemClock`, `FakeClock` with `set` and `advance` (FR-001)
- [ ] T002 [US2] Add `test/clock.test.ts` covering the `FakeClock` and `systemClock` scenarios (FR-001, FR-006)
- [ ] T003 [US1] Create `src/server.ts`: `createServer({ clock })` with `GET /healthz`, `405` and `404` JSON responses (FR-002, FR-003)
- [ ] T004 [US1] Create `src/main.ts`: listen on `PORT`/`HOST` with `systemClock` only when run directly (FR-004)
- [ ] T005 [US1] Add `test/server.test.ts`: start on port 0 with a `FakeClock`, check every acceptance scenario, close the server (FR-003, FR-006)
- [ ] T006 [US1] Run `npm run typecheck && npm test` and confirm both pass (SC-001, SC-002)
