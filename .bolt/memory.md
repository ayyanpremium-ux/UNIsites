# Project memory

## Product intent & audience

- Streaming app branded **StreamVault**: catalog of movies and series (~16 titles, e.g. "Velocity" 4 episodes, "Bigger" 5 episodes, classics like "Night of the Living Dead") with playable video content.
- Core flows: browse catalog → click a title → playback; series support multi-episode selection.
- Playback start speed is a top user priority ("make it as fast as you can").
- SEO matters to the user: wants StreamVault on Google's first page for the brand name.

## Brand personality & voice

- Polished, production-quality feel; user cares about content detail correctness (previously caught a typo in a movie description).

## Visual design & UX direction

- Player UX: brief "Loading episode" overlay while an episode initializes, then video starts with sound enabled.
- Player includes an Episodes menu allowing mid-playback episode switching.
- Intro animation and sound effects exist and are valued; preserve them.
- Perceived-instant playback patterns (valued, keep expanding):
  - Hover-prefetch on catalog cards: hovering a poster pre-loads the video AND episode list for series.
  - Next-episode background prefetch during playback ("binge-ready" switching).
  - Player opens instantly on click — never blocked on data round-trips.

## Decisions, constraints & rationale

- `PlayerShell` must follow React hooks rules: no hooks after early returns (previous duplicate loading block + conditional hook caused a crash on series start).
- `Player` accepts a `waiting` state to render loading overlay instead of mounting `<video>` with no source.
- Movies and series share a player path; series auto-start Episode 1 on play.
- A fix touching series playback must not regress movie playback.
- "Nothing plays" root cause (resolved): lost catalog database connection settings (restored), plus old Google sample-video host blocking; all 25 videos re-pointed to verified public-domain Archive.org-hosted streams.
- Don't bundle video files into the site — some are multi-GB; rejected as it would slow the site.
- Catalog size optimization: all titles swapped to smallest streamable archive derivative, now ~3,100 MB total (down from ~44,000 MB), all streaming cleanly.
- Speed architecture: resume-position lookup resolves in parallel; ContentRow warms videos on hover; series modal prefetches episodes. Remaining bottleneck is the archive server's first-bytes latency, not the app.
- Episodes play real vintage public-domain shorts with sound; archive host may buffer 10–20s at busy times — slow buffering ≠ broken.
- Catalog database connection settings file has been lost more than once; restore it when streaming fails.
- SEO infrastructure: rebuilt `index.html` (recurring-loss pattern) with full SEO — title/description, structured data (incl. SearchAction), Open Graph/Twitter cards, `sitemap.xml`, `robots.txt`, noscript fallback.
- **Deployment**: site deploys to GitHub Pages via the project's own GitHub Actions workflow; files added to the project (e.g. Google verification file) are included in that build automatically — just ensure latest version is pushed before verifying.
- **Full-fix pass (done)**: repaired broken series hover-prefetch (helper import missing in catalog rows — hover-prefetch was silently failing), fixed a data-layer typing error, removed two dead-code blocks. Project passes type check, lint, and production build with zero errors.
- Sitemap canonical links verified to match the live deployment domain.

## Open questions & assumptions

- Search Console: verification file is in the build but not yet confirmed verified; sitemap submission and indexing status pending. Remaining user steps: publish → Verify → submit `sitemap.xml` → Request Indexing for homepage.
- Individual titles may still stall under archive-server load; swap to lighter sources per title as reported.
- Other typos may exist in per-title descriptions in the catalog database.
- Recurring file losses (`index.html`, connection settings) have no identified cause — watch for recurrence.
- Resume-point parallel resolution edge cases (very short videos, immediate jump) not yet user-tested.