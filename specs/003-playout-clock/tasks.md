# Tasks: Playout clock

**Input**: `specs/003-playout-clock/` (spec.md, plan.md)

- [ ] T001 [US3] Create `src/playout/schedule.ts`: `ProgrammeItem`, `Gap`, `ScheduleEntry`, `Schedule` and `parseSchedule` with every rule in FR-002 (FR-001, FR-002)
- [ ] T002 [US3] Add `test/playout-schedule.test.ts`: US3's scenarios and one rejection per FR-002 rule (FR-006)
- [ ] T003 [US1] Create `src/playout/nowPlaying.ts`: `nowPlaying` and the `NowPlaying` type per FR-003 and FR-004, pure (FR-005)
- [ ] T004 [US1] Add `test/playout-now.test.ts`: US1's scenarios, the first and last frame of an item, the loop wrap, and a time 10 years after the epoch (FR-006)
- [ ] T005 [US2] Handle gaps, an empty schedule, times before the epoch and non-finite times; add US2's scenarios to `test/playout-now.test.ts` (FR-003, FR-006)
- [ ] T006 Run `npm run typecheck && npm test` and confirm both pass (SC-001)
