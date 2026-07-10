/**
 * Loads every fixture JSON file from /fixtures into the feeds table.
 * Run with: npm run load-fixtures
 *
 * Skips:
 *  - Files not in the feed registry (e.g. release-timeline.json)
 *  - vertical-performance-history.json (multi-snapshot backfill — M2 task)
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

function extractAsOf(payload: unknown): Date | null {
  if (typeof payload !== "object" || payload === null) return null;
  const p = payload as Record<string, unknown>;
  // Check top-level fields first, then fall back to nested meta object
  const meta = p.meta as Record<string, unknown> | undefined;
  const candidate = p.last_refreshed ?? p.as_of ?? p.date
    ?? meta?.last_refreshed ?? meta?.as_of;
  if (typeof candidate === "string") {
    const d = new Date(candidate);
    if (!isNaN(d.getTime())) return d;
  }
  return null;
}

async function main() {
  const fixturesDir = path.join(process.cwd(), "fixtures");
  const files = fs.readdirSync(fixturesDir).filter((f) => f.endsWith(".json")).sort();

  for (const filename of files) {
    if (filename === "vertical-performance-history.json") {
      console.log(`⏭  Skipping ${filename} — multi-snapshot backfill is an M2 task`);
      continue;
    }

    const feedName = FEED_MAP[filename];
    if (!feedName) {
      console.log(`⏭  Skipping ${filename} (not in feed registry)`);
      continue;
    }

    const filepath = path.join(fixturesDir, filename);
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
