# Implementation Plan: Channel registry

**Branch**: `002-channel-registry` | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)

## Summary

A pure validator for the channel list, a file loader that never throws, neighbour lookup for
channel up/down, a `GET /channels` route on the existing server, and a starter
`config/channels.json`.

## Technical Context

**Language/Version**: TypeScript run directly by Node.js 24 | **I/O**: `node:fs/promises`
**Testing**: `node:test`; loader tests write temporary files under `os.tmpdir()`
**Constraints**: no new dependencies; hand-written validation (no schema library); tests offline

## Constitution Check

I roadmap item 002 ✓ · II owner merges ✓ · III one PR with tests ✓ · IV no dependency change ✓ ·
V offline tests ✓ · VI no planning files or CI touched ✓ · VII nothing visual ✓

## Project Structure

```text
src/channels/registry.ts
src/server.ts            (GET /channels)
src/main.ts              (load config/channels.json)
config/channels.json
test/channels.test.ts
test/server-channels.test.ts
```
