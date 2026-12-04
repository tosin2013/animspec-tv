# animspec-tv Constitution

animspec-tv is an old-school, cable-style TV service built on
[animspec](https://github.com/tosin2013/animspec): 24/7 channels rendered live, with station IDs,
ad breaks and a test card. It is built item by item from its roadmap by
[Chalkeus](https://github.com/tosin2013/chalkeus), which is also what the project tests: every change
is planned first, approved by the owner, and traceable to a roadmap item. Agents may draft and
build; the owner decides.

## Core Principles

### I. The roadmap decides what gets built

`.specify/memory/roadmap.md` is the record of what animspec-tv will become and in what order.
Work starts only on a roadmap item whose spec and tasks exist and whose dependencies are
`verified`. A change that no item asks for is not made.

### II. The owner decides, in writing

The owner and the controller (the agent driving the work) plan together: the controller may
draft the roadmap, specs and tasks; the owner reviews, edits and merges them. Merging is the
approval. An item becomes `verified` only when the owner merges the change that says so.

### III. Every change arrives by pull request, with tests

Each change is one pull request for one roadmap item, titled in
[Conventional Commits](https://www.conventionalcommits.org/) form. It adds or updates tests
for what it changes, keeps every existing test passing, and passes CI. The owner merges; no
one pushes to `main`.

### IV. Dependencies are approved in planning

`package.json` and `package-lock.json` declare every dependency the roadmap needs, and they change
only through a planning pull request the owner merges. An item never adds a dependency. Packages
whose install runs native builds (`node-gyp`) or downloads from outside the npm registry are not
used.

### V. Tests are deterministic and offline

Tests run with `npm run typecheck && npm test` and need no network, no Docker, no ffmpeg, no
language model and no external service. Time, randomness, the language model, audio decoding,
process spawning and network APIs sit behind small interfaces with in-process fakes. A test that
fails sometimes is a defect.

### VI. Planning files and CI belong to the owner

The constitution, the roadmap, specs, `package.json`, `package-lock.json`, `tsconfig.json`,
`types/` and `.github/` change only through owner pull requests. An item's allowed paths never
include them.

### VII. What a machine can't judge, the owner checks

Whether the picture looks right, a channel change feels right, audio stays in sync to the ear,
or a stream really reaches YouTube is not decided by tests. Items that touch those list the
checks in `## Item acceptance`, and the owner performs them before approving the item.

## Technology

Node.js 24 running TypeScript directly (native type stripping, erasable syntax only, no build
step); `node:test` for tests and `tsc --noEmit` for types; `node:http` for the server,
`node:sqlite` for storage; `animspec` with `@napi-rs/canvas` for rendering; `@anthropic-ai/sdk` for
generated programming. Frames reach the browser as MJPEG over HTTP, metadata as Server-Sent
Events, and audio through an `<audio>` element synced to the channel clock.

## Governance

This constitution outranks other practices. Amendments are owner pull requests that state the
reason, update the version below, and record the change at the top of this file.

**Version**: 1.0.0 | **Ratified**: 2026-12-03 | **Last Amended**: 2026-12-03
