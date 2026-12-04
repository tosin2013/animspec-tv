# Feature Specification: Channel registry

**Feature Branch**: `002-channel-registry`

**Created**: 2026-12-03

**Status**: Draft

**Input**: Roadmap item 002. Channels are configured in a JSON file, validated on load, listed by
the server, and navigable with channel up and down. Builds on the scaffold (001).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The owner defines the channel line-up in a file (Priority: P1)

As the owner, I describe each channel (number, name, type, theme) in `config/channels.json`, and
the service tells me exactly what is wrong with any channel it rejects, so that a typo never takes
the whole line-up off air.

**Why this priority**: Playout (003) and everything after it work per channel.

**Independent Test**: Call `parseChannels` with valid and invalid inputs.

**Acceptance Scenarios**:

1. **Given** the input `[{"number":3,"name":"Retro","type":"animspec","theme":"80s arcade",
   "seed":7,"epoch":"2026-01-01T00:00:00.000Z"}]`, **When** `parseChannels` runs, **Then**
   `errors` is empty and the one channel has the defaults `fps: 30`, `breakTemplate:
   "standard"` and `broadcast: false`.
2. **Given** channels numbered 12 and 3 (both valid), **When** parsed, **Then** `channels` is
   ordered 3, 12.
3. **Given** a channel with `"type":"cooking"`, **When** parsed, **Then** that channel is left out,
   the others are kept, and `errors` holds one message that contains the channel number and the
   field name `type`.
4. **Given** two channels with number 5, **When** parsed, **Then** the first is kept, the second
   is left out, and `errors` holds a message that contains `5` and `duplicate`.
5. **Given** a `youtube` channel with `"broadcast": true`, **When** parsed, **Then** it is left out
   with an error that contains `broadcast`: YouTube embeds never enter an outgoing stream (roadmap
   C-06).
6. **Given** an input that is not an array (for example `{}`), **When** parsed, **Then**
   `channels` is empty and `errors` has exactly one message.

---

### User Story 2 - Viewers can step through channels (Priority: P1)

As a viewer, I press channel up or down and land on the next configured channel, wrapping around
at the ends, so that gaps in the numbering don't matter.

**Why this priority**: The web TV page (009) is built on this.

**Independent Test**: Call `findChannel` and `stepChannel` on a parsed registry.

**Acceptance Scenarios**:

1. **Given** channels 3, 7 and 12, **When** `stepChannel(registry, 7, 1)`, **Then** the result is
   channel 12; **When** `stepChannel(registry, 12, 1)`, **Then** channel 3; **When**
   `stepChannel(registry, 3, -1)`, **Then** channel 12.
2. **Given** the same channels, **When** `stepChannel(registry, 5, 1)` (not a configured
   number), **Then** the result is channel 7, the next configured number above 5; with `-1` it is
   channel 3.
3. **Given** the same channels, **When** `findChannel(registry, 4)`, **Then** the result is
   `undefined`.
4. **Given** an empty registry, **When** `stepChannel` is called, **Then** the result is
   `undefined`.

---

### User Story 3 - The server lists the channels (Priority: P2)

As a client of the server, I call `GET /channels` and get the line-up, so that the web page and
the guide can show it.

**Independent Test**: Create the server with a registry and call `GET /channels`.

**Acceptance Scenarios**:

1. **Given** a server created with `{ clock, channels }` holding channels 3 and 12, **When** a
   client calls `GET /channels`, **Then** the response is `200` JSON
   `{"channels":[{"number":3,"name":…,"type":…},{"number":12,…}]}` with each channel's `number`,
   `name`, `type`, `theme` and `fps`, in number order.
2. **Given** a server created without `channels`, **When** a client calls `GET /channels`,
   **Then** the response is `200` with `{"channels":[]}`, and `GET /healthz` still behaves as in
   001.

### Edge Cases

- `loadChannels(path)` on a file that doesn't exist or isn't valid JSON returns no channels and
  one error naming the path; it never throws.
- Unknown extra fields on a channel are ignored, not errors.
- Every error message starts with the channel's position in the input (`channels[2]`) and, when
  it has a usable number, the number (`channel 5`).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `src/channels/registry.ts` MUST export `type ChannelType = "animspec" | "music" |
  "archive" | "youtube"` and `interface Channel { number: number; name: string; type:
  ChannelType; theme: string; fps: number; seed: number; epoch: string; breakTemplate: string;
  broadcast: boolean; sources: string[] }`.
- **FR-002**: Validation rules: `number` integer 1–999; `name` non-empty string, at most 40
  characters; `type` one of the four types; `theme` string (may be empty); `fps` integer 1–60,
  default 30; `seed` integer 0–4294967295; `epoch` an ISO 8601 date-time that `Date.parse`
  accepts, returned unchanged; `breakTemplate` non-empty string, default `"standard"`;
  `broadcast` boolean, default `false`, and never `true` for `youtube`; `sources` array of
  strings, default `[]`.
- **FR-003**: `parseChannels(input: unknown): { channels: Channel[]; errors: string[] }` — invalid
  channels are left out with one message each; duplicates by number keep the first; output is
  sorted by number. `type ChannelRegistry = readonly Channel[]`.
- **FR-004**: `loadChannels(path: string): Promise<{ channels: Channel[]; errors: string[] }>`
  reads and parses the file; it never throws.
- **FR-005**: `findChannel(registry, number)` and `stepChannel(registry, from, direction: 1 | -1)`
  as described in User Story 2.
- **FR-006**: `createServer` (from 001) MUST accept an optional `channels?: ChannelRegistry` and
  serve `GET /channels` as in User Story 3; other methods on `/channels` return `405` like
  `/healthz`.
- **FR-007**: `config/channels.json` MUST define a starter line-up that parses with no errors: at
  least one channel of each type `animspec`, `music`, `archive` and `youtube`.
- **FR-008**: `src/main.ts` MUST load `config/channels.json` (or the path in `CHANNELS_FILE`),
  print each error to stderr, and pass the channels to the server.
- **FR-009**: No dependency may be added or changed.

## Allowed paths

- `src/*`
- `test/*`
- `config/*`

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `npm ci --offline && npm run typecheck && npm test` passes on a clean checkout.
- **SC-002**: Every validation rule in FR-002 has at least one test that rejects a bad value.

## Assumptions

- The scaffold (001) is merged: `createServer({ clock })` and `FakeClock` exist.
