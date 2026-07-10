// Feed names the app recognizes. Used to validate ingest POSTs and the bulk
// importer, and (via HISTORY_ONLY_FEEDS below) to drive the Feed Health strip.
export const FEED_REGISTRY = new Set([
  "cos-signals",
  "dinakar-orbit",
  "direct-reports",
  "vertical-performance",
  "vertical-performance-snapshot",
  "vertical-budget",
  "release-readiness",
  "ai-sdlc",
  "ai-pm-trends",
  "release-timeline",
]);

// History-only feeds hold raw historical snapshots loaded in bulk (backfill),
// not a live cadence feeder. The Feed Health strip must not apply a cadence or
// staleness expectation to these — the absence of a recent row is expected, not
// a red flag. vertical-performance-snapshot is the raw weekly flash history;
// vertical-performance is the live daily feeder the dashboard renders.
export const HISTORY_ONLY_FEEDS = new Set([
  "vertical-performance-snapshot",
]);
