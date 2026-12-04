# Tasks: Channel registry

**Input**: `specs/002-channel-registry/` (spec.md, plan.md)

- [ ] T001 [US1] Create `src/channels/registry.ts`: `Channel`, `ChannelType`, `parseChannels` with every rule in FR-002 (FR-001, FR-002, FR-003)
- [ ] T002 [US1] Add `loadChannels(path)` that reads JSON and never throws (FR-004)
- [ ] T003 [US2] Add `findChannel` and `stepChannel` with wrap-around (FR-005)
- [ ] T004 [US1] Add `test/channels.test.ts`: each acceptance scenario of US1 and US2, and one rejection per FR-002 rule (SC-002)
- [ ] T005 [US3] Extend `createServer` with optional `channels` and `GET /channels`; add `test/server-channels.test.ts` (FR-006)
- [ ] T006 [US1] Create `config/channels.json` with one channel of each type, and load it in `src/main.ts` from `CHANNELS_FILE` or the default (FR-007, FR-008)
- [ ] T007 Run `npm run typecheck && npm test` and confirm both pass (SC-001)
