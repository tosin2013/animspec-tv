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
