# Chalkeus log

animspec-tv is built item by item by [Chalkeus](https://github.com/tosin2013/chalkeus), and is
also a test of it: can Chalkeus carry a whole project, from an empty repository to the last
roadmap item, when the owner answers only on GitHub? This log records every point where it
couldn't, what was raised, and how long it took to clear.

## How blockers are handled

1. An item that Chalkeus can't run, grade or publish stays blocked in the roadmap, with a note
   that links the issue.
2. A gap in Chalkeus becomes an issue on `tosin2013/chalkeus`; a gap in this project's planning
   becomes a planning PR here.
3. Limits that are Chalkeus's by design (no live model in grading, C-16; humans approve and merge,
   C-12) are not blockers: they are handled by fakes and owner acceptance checks (roadmap C-09,
   C-11).

## Known before the first run

| Area | What | Affects | Plan |
|---|---|---|---|
| Node targets | No Node.js target had run for real before this one (Java and Python had) | every item | watch 001 closely |
| ffmpeg | The `node24` toolchain has no ffmpeg | 011, 021 | fakes in tests; real runs are owner acceptance; a toolchain image if needed (Chalkeus 022) |
| Golden frames | Pixel hashes differ by processor type | 006 | arm64 reference set (roadmap C-10) |

## Entries

| Date | Item | What happened | Raised | Cleared |
|---|---|---|---|---|
| 2026-12-03 | 001 | First `doctor` on a Node target: gate `allow`; fails only on setup (`forge up` not run, no hidden tests yet) | — | — |
| 2026-12-03 | — | `doctor` warns that the host's `spec` (0.6.0) differs from the pinned spec-status (0.4.1); the gate runs the host's copy | not yet (minor) | |
| 2026-12-03 | — | `doctor`'s CI review didn't recognise the CI's separate `npm` steps as the test command (it read the forge commands correctly) | not yet (minor) | |
| 2026-12-03 | — | The GitHub-loop guide says `forge github sync` creates the item issues, but `sync` works only on the fixture repository; for a target, step mode creates them | not yet (docs) | |
| 2026-12-04 | 024 | Issue sync left abandoned item 024's issue (#25) open with `status:planned` and its old body after roadmap 1.1.0; sync skipped inactive items | [chalkeus#264](https://github.com/tosin2013/chalkeus/issues/264) | fix: [chalkeus#265](https://github.com/tosin2013/chalkeus/pull/265) |
| 2026-12-04 | 001 | **First item delivered.** Hidden tests drafted automatically (companion #17); approved 02:45; draft PR #44 at 02:48, passing attempt 1, $0.036, 24k tokens; owner merged 02:52; status PR #45 opened 20 s later (exactly one line); merged 02:55; run closed 02:56 | — | — |
| 2026-12-04 | 001 | The item PR also ticked the boxes in `specs/001-scaffold/tasks.md`, outside the spec's allowed paths (`src/*`, `test/*`); the constitution treats specs as the owner's. Should task boxes move to the status PR? | not yet (question) | |
| 2026-12-04 | 001 | Tracking issue #43's status line stayed "waiting for a maintainer to approve the start" through the build and the PR; only the final post updated it | not yet (minor) | |
| 2026-12-04 | 001 | Status PR #45's description says "`planned` → `verified`"; the diff is `specced` → `verified` | not yet (minor) | |
| 2026-12-04 | 001 | Run evidence was written to the Chalkeus checkout's `specs/037-pluggable-scm/evidence/` because that checkout was on a spec branch (documented behaviour); a target's runs land inside an unrelated Chalkeus spec | not yet (question) | |
