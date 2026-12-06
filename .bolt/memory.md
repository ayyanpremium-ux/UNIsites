# Project memory

## Product intent & audience

- Streaming-style app: catalog of movies and series (16 titles, e.g. "Velocity" series, "Bigger" series, classics like "Night of the Living Dead") with playable video content.
- Core flows: browse catalog → click a title → playback; series support multi-episode selection (Velocity: 4 episodes, Bigger: 5).
- User values fast start times for playback.

## Brand personality & voice

- Polished, production-quality feel; user cares about correctness of content details (caught a typo in a movie description in the catalog database).

## Visual design & UX direction

- Player UX: brief "Loading episode" overlay while an episode initializes, then video starts with sound enabled.
- Player includes an Episodes menu allowing mid-playback episode switching.
- Intro animation and sound effects exist and are valued; preserve them.
- Catalog cards now support hover-prefetch: hovering a poster starts background fetching of that video so pressing play feels near-instant.

## Decisions, constraints & rationale

- `PlayerShell` must follow React hooks rules: no hooks after early returns (previous duplicate loading block + conditional hook caused a crash on series start).
- `Player` accepts a `waiting` state to render loading overlay instead of mounting `<video>` with no source.
- Movies and series share a player path; series auto-start Episode 1 on play.
- A fix touching series playback must not regress movie playback.
- Root cause of "nothing plays" (resolved): lost catalog database connection settings (restored), plus old Google sample-video host now blocking. All 25 videos re-pointed to verified public-domain Archive.org-hosted streams, tested through the app's data path.
- Don't bundle video files into the site — some are multi-GB (Charade was 36 GB); rejected as it would slow the site. Instead:
  - Swapped each video to the smallest available derivative on the Archive host; catalog dropped ~44,000 MB → ~5,200 MB (Charade 36,800 → 628 MB). All 25 re-tested.
  - Added hover-prefetch on catalog cards for perceived-instant playback.
- Episodes play real vintage car/animation shorts from the public-domain film archive, with sound.
- Archive-hosted content still buffers 10–20s at times; spinner is normal — don't treat slow buffering as broken.
- App has a catalog database connection settings file that has been cleared/lost more than once; must be restored when streaming fails.

## Open questions & assumptions

- Individual titles may still stall; user may report specific ones — swap source per title as needed.
- Catalog data lives in a database/data file with per-title descriptions; other typos may exist.
- Catalog size may grow beyond 16 titles; episode structures per series not fully enumerated.
- Recurring loss of the connection settings file has no identified cause — watch for recurrence.