# Project memory

## Product intent & audience

- Streaming-style app: catalog of movies and series (16 titles, e.g. "Velocity" series, "Bigger" series, classics like "Night of the Living Dead") with playable video content.
- Core flows: browse catalog → click a title → playback; series support multi-episode selection (Velocity: 4 episodes, Bigger: 5).
- Playback start speed is a top user priority ("make it as fast as you can").

## Brand personality & voice

- Polished, production-quality feel; user cares about correctness of content details (caught a typo in a movie description in the catalog database).

## Visual design & UX direction

- Player UX: brief "Loading episode" overlay while an episode initializes, then video starts with sound enabled.
- Player includes an Episodes menu allowing mid-playback episode switching.
- Intro animation and sound effects exist and are valued; preserve them.
- Perceived-instant playback patterns (valued, keep expanding):
  - Hover-prefetch on catalog cards: hovering a poster pre-loads the video AND the episode list for series.
  - Next-episode background prefetch during playback ("binge-ready" switching).
  - Player opens instantly on click — never blocked on data round-trips.

## Decisions, constraints & rationale

- `PlayerShell` must follow React hooks rules: no hooks after early returns (previous duplicate loading block + conditional hook caused a crash on series start).
- `Player` accepts a `waiting` state to render loading overlay instead of mounting `<video>` with no source.
- Movies and series share a player path; series auto-start Episode 1 on play.
- A fix touching series playback must not regress movie playback.
- Root cause of "nothing plays" (resolved): lost catalog database connection settings (restored), plus old Google sample-video host blocking; all 25 videos re-pointed to verified public-domain Archive.org-hosted streams, tested through the app's data path.
- Don't bundle video files into the site — some are multi-GB; rejected as it would slow the site.
- Catalog size optimization (ongoing): swapped every title to the smallest streamable derivative on the archive host. Progression: ~44,000 MB → ~5,215 MB → **~3,100 MB now**, all 25 videos re-tested and streaming cleanly. Notable recent swaps: The Kid 716→15 MB, His Girl Friday 427→73 MB, Caligari 723→427 MB, Charade 628→405 MB, Dementia 13 534→236 MB, Night of the Living Dead 318→188 MB, Last Man on Earth 501→391 MB.
- Speed architecture (current):
  - Resume-position lookup no longer blocks player open; resolves in parallel, playback skips to resume point once known, even mid-playback.
  - ContentRow warms videos on hover; series modal opening prefetches episodes.
  - Remaining bottleneck is the archive server's first-bytes latency, not the app.
- Episodes play real vintage car/animation shorts from the public-domain film archive, with sound.
- Archive-hosted content still buffers 10–20s at busy times; spinner is normal — don't treat slow buffering as broken.
- App has a catalog database connection settings file that has been cleared/lost more than once; must be restored when streaming fails.

## Open questions & assumptions

- Individual titles may still stall due to archive-server load; user may report specific ones — swap to a lighter source per title as needed.
- Catalog data lives in a database/data file with per-title descriptions; other typos may exist.
- Catalog size may grow beyond 16 titles; episode structures per series not fully enumerated.
- Recurring loss of the connection settings file has no identified cause — watch for recurrence.
- Resume-point parallel resolution: edge cases (very short videos, immediate resume jump) not yet user-tested.