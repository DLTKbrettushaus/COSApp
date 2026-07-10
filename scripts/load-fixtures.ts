/**
 * Loads every fixture JSON file from /fixtures into the feeds table.
 * Run with: npm run load-fixtures
 *
 * Most feeds load one file → one row. The exception is
 * vertical-performance-history.json, which is a single document holding 25
 * weekly snapshots (Q1+Q2). It is fanned out into one timestamped row per
 * snapshot (as_of = each snapshot's report_date) so the history is queryable
 * as a time series. No page renders it yet — that UI is deferred. Live ingest
 * for this feed is also deferred until the feeder contract is defined.
 *
 * Skips files that aren't recognized fixtures.
 */

import { config } from "dotenv";
config({ path: ".env.local" });

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { feeds } from "../src/db/schema";
import path from "path";
import fs from "fs";

const FEED_MAP: Record<string, string> = {
  "cos-signals.json": "cos-signals",
  "dinakar-orbit.json": "dinakar-orbit",
  "direct-reports.json": "direct-reports",
  "vertical-performance.json": "vertical-performance",
  "vertical-budget.json": "vertical-budget",
  "release-readiness.json": "release-readiness",
  "ai-sdlc.json": "ai-sdlc",
  "ai-pm-trends.json": "ai-pm-trends",
  "release-timeline.json": "release-timeline",
};

const client = postgres(process.env.DATABASE_URL!);
const db = drizzle(client, { schema: { feeds } });

// This one file is a single document containing many weekly snapshots; it is
// fanned out into one row per snapshot rather than loaded as a single row.
const HISTORY_FILE = "vertical-performance-history.json";
const HISTORY_FEED = "vertical-performance-history";

function extractAsOf(payload: unknown): Date | null {
  if (typeof payload !== "object" || payload === null) return null;
  const p = payload as Record<string, unknown>;
  // Check top-level fields first, then fall back to nested meta object
  const meta = p.meta as Record<string, unknown> | undefined;
  const candidate = p.last_refreshed ?? p.as_of ?? p.date ?? p.report_date
    ?? meta?.last_refreshed ?? meta?.as_of;
  if (typeof candidate === "string") {
    const d = new Date(candidate);
    if (!isNaN(d.getTime())) return d;
  }
  return null;
}

// Fan the history document out into one timestamped row per weekly snapshot.
async function loadHistory(filepath: string) {
  const doc = JSON.parse(fs.readFileSync(filepath, "utf-8"));
  const snapshots: unknown[] = Array.isArray(doc.weekly_snapshots) ? doc.weekly_snapshots : [];
  if (snapshots.length === 0) {
    console.log(`⚠  ${HISTORY_FILE} has no weekly_snapshots — nothing to load`);
    return;
  }
  let count = 0;
  for (const snap of snapshots) {
    const asOf = extractAsOf(snap) ?? new Date();
    await db.insert(feeds).values({ feedName: HISTORY_FEED, asOf, payload: snap as Record<string, unknown> });
    count++;
  }
  console.log(`✓  Loaded ${HISTORY_FILE}  →  feed="${HISTORY_FEED}"  (${count} weekly snapshots as timestamped rows)`);
}

async function main() {
  const fixturesDir = path.join(process.cwd(), "fixtures");
  const files = fs.readdirSync(fixturesDir).filter((f) => f.endsWith(".json")).sort();

  for (const filename of files) {
    const filepath = path.join(fixturesDir, filename);

    if (filename === HISTORY_FILE) {
      await loadHistory(filepath);
      continue;
    }

    const feedName = FEED_MAP[filename];
    if (!feedName) {
      console.log(`⏭  Skipping ${filename} (not a recognized fixture)`);
      continue;
    }

    const payload = JSON.parse(fs.readFileSync(filepath, "utf-8"));
    const asOf = extractAsOf(payload) ?? new Date();

    await db.insert(feeds).values({ feedName, asOf, payload });
    console.log(`✓  Loaded ${filename}  →  feed="${feedName}"  as_of=${asOf.toISOString()}`);
  }

  await client.end();
  console.log("\nDone.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
