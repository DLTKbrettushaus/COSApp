/**
 * One-time backfill of raw weekly flash history.
 *
 *   npm run backfill-history
 *   npm run backfill-history -- --database-url postgres://user:pass@host/db
 *
 * Reads fixtures/vertical-performance-history.json and inserts one
 * `vertical-performance-snapshot` row per weekly flash snapshot, with `as_of`
 * set from each snapshot's week-ending report_date. This is the raw weekly
 * flash history, kept under its own feed name and distinct from the live daily
 * `vertical-performance` feeder output that the Vertical Performance tab renders.
 *
 * Idempotent — any snapshot whose as_of already exists for the feed is skipped,
 * so re-running never creates duplicate weekly rows.
 *
 * --database-url overrides DATABASE_URL from .env.local so the same script can
 * later backfill production.
 */

import { config } from "dotenv";
config({ path: ".env.local" });

import { drizzle } from "drizzle-orm/postgres-js";
import { and, eq } from "drizzle-orm";
import postgres from "postgres";
import path from "path";
import fs from "fs";
import { feeds } from "../src/db/schema";

const FEED_NAME = "vertical-performance-snapshot";
const HISTORY_FILE = "fixtures/vertical-performance-history.json";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

interface Snapshot { report_date?: string; [k: string]: unknown }

function parseDatabaseUrl(argv: string[]): string | undefined {
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--database-url") return argv[i + 1];
    if (a.startsWith("--database-url=")) return a.slice("--database-url=".length);
  }
  return undefined;
}

/** Parse a "YYYY-MM-DD" report date to a timestamptz at midnight UTC. */
function reportDateToAsOf(name: string): Date | null {
  if (!DATE_RE.test(name)) return null;
  const d = new Date(`${name}T00:00:00Z`);
  return isNaN(d.getTime()) ? null : d;
}

async function main() {
  const overrideUrl = parseDatabaseUrl(process.argv.slice(2));
  const connectionString = overrideUrl ?? process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("✗  No database connection. Pass --database-url or set DATABASE_URL in .env.local");
    process.exit(1);
  }

  const filePath = path.resolve(process.cwd(), HISTORY_FILE);
  if (!fs.existsSync(filePath)) {
    console.error(`✗  History file not found: ${filePath}`);
    process.exit(1);
  }

  const doc = JSON.parse(fs.readFileSync(filePath, "utf-8")) as { weekly_snapshots?: Snapshot[] };
  const snapshots = doc.weekly_snapshots ?? [];
  if (snapshots.length === 0) {
    console.error("✗  No weekly_snapshots array found in history file.");
    process.exit(1);
  }

  console.log(`Backfilling "${FEED_NAME}" from ${HISTORY_FILE}`);
  console.log(`Database:  ${overrideUrl ? "--database-url override" : ".env.local DATABASE_URL"}`);
  console.log(`Snapshots: ${snapshots.length}\n`);

  const client = postgres(connectionString);
  const db = drizzle(client, { schema: { feeds } });

  let inserted = 0;
  let skippedExisting = 0;
  let skippedNoDate = 0;

  try {
    // Oldest first, so history reads chronologically.
    const ordered = [...snapshots].sort((a, b) => (a.report_date ?? "").localeCompare(b.report_date ?? ""));

    for (const snap of ordered) {
      const rd = snap.report_date;
      const asOf = rd ? reportDateToAsOf(rd) : null;
      if (!asOf) {
        console.log(`⚠  snapshot with missing/invalid report_date (${rd ?? "none"}) — skipped`);
        skippedNoDate++;
        continue;
      }

      const existing = await db
        .select({ id: feeds.id })
        .from(feeds)
        .where(and(eq(feeds.feedName, FEED_NAME), eq(feeds.asOf, asOf)))
        .limit(1);
      if (existing.length > 0) {
        console.log(`⏭  ${rd} — row already exists for ${FEED_NAME}`);
        skippedExisting++;
        continue;
      }

      await db.insert(feeds).values({ feedName: FEED_NAME, asOf, payload: snap });
      console.log(`✓  ${rd} — inserted weekly snapshot`);
      inserted++;
    }
  } finally {
    await client.end();
  }

  console.log("\n──────── Backfill summary ────────");
  console.log(`Inserted:              ${inserted}`);
  console.log(`Skipped (existing):    ${skippedExisting}`);
  if (skippedNoDate > 0) console.log(`Skipped (no date):     ${skippedNoDate}`);
  console.log("──────────────────────────────────");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
