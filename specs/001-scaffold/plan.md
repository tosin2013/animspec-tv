# Implementation Plan: Scaffold

**Branch**: `001-scaffold` | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)

## Summary

Add the `Clock` (system and fake), a `node:http` server with `GET /healthz`, an entry point, and
tests that start the server on port 0 with a fake clock and call it with `fetch`.

## Technical Context

**Language/Version**: TypeScript run directly by Node.js 24 (type stripping) | **HTTP**: `node:http`
**Testing**: `node:test` + `node:assert/strict`, global `fetch` against `127.0.0.1` |
**Types**: `tsc --noEmit` (`npm run typecheck`)
**Constraints**: no new dependencies; erasable syntax only; tests offline (constitution IV, V)

## Constitution Check

I roadmap item 001 ✓ · II owner merges ✓ · III one PR with tests ✓ · IV no dependency change ✓ ·
V offline tests ✓ · VI no planning files or CI touched ✓ · VII nothing visual ✓

## Project Structure

```text
src/clock.ts
src/server.ts
src/main.ts
test/clock.test.ts
test/server.test.ts
```
