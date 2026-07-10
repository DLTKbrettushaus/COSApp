/**
 * Bulk importer for dated feeder snapshots.
 *
 *   npm run import -- --dir <path>
 *   npm run import -- --dir <path> --database-url postgres://user:pass@host/db
 *
 * Walks a folder of dated subfolders (YYYY-MM-DD), each containing feeder JSON
 * files, and inserts each file into the `feeds` table with `as_of` set from the
 * folder date. Filenames map to feed_name by stripping ".json"; files whose name
 * isn't in the feed registry are skipped.
 *
 * Idempotent — a file is skipped when either:
 *   1. a row already exists for that (feed_name, as_of), or
 *   2. its payload is identical to that feed's most recent row (so a weekly feed
 *      copied into every daily folder produces just one row, not seven).
 *
 * --database-url overrides the DATABASE_URL from .env.local, so the same script
 * can later load production without editing any files.
 *
 * Prints a summary of inserted vs skipped at the end.
 */

import { config } from "dotenv";
config({ path: ".env.local" });

import { drizzle } from "drizzle-orm/postgres-js";
import { and, desc, eq, lte } from "drizzle-orm";
import postgres from "postgres";
import path from "path";
import fs from "fs";
import { feeds } from "../src/db/schema";
import { FEED_REGISTRY } from "../src/lib/feeds";

// ── Arg parsing ────────────────────────────────────────────────────────────
interface Args { dir?: string; databaseUrl?: string }

function parseArgs(argv: string[]): Args {
  const args: Args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const take = (inline: string) => {
      const eq = a.indexOf("=");
      if (eq >= 0) return a.slice(eq + 1);
      return argv[++i]; // next token
    };
    if (a === "--dir" || a.startsWith("--dir=")) args.dir = take("--dir");
    else if (a === "--database-url" || a.startsWith("--database-url=")) args.databaseUrl = take("--database-url");
  }
  return args;
}

// ── Helpers ──────────────────────────────────────────────────────────────
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Parse a "YYYY-MM-DD" folder name to a timestamptz at midnight UTC. */
function folderDateToAsOf(name: string): Date | null {
  if (!DATE_RE.test(name)) return null;
  const d = new Date(`${name}T00:00:00Z`);
  return isNaN(d.getTime()) ? null : d;
}

/** Canonical JSON (recursively key-sorted) for order-insensitive equality.
 *  Postgres jsonb does not preserve key order, so we compare canonical forms
 *  rather than raw bytes to reliably detect an unchanged payload. */
function canonical(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  const obj = value as Record<string, unknown>;
  return `{${Object.keys(obj).sort().map((k) => `${JSON.stringify(k)}:${canonical(obj[k])}`).join(",")}}`;
}

// ── Main ───────────────────────────────────────────────────────────────────
async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (!args.dir) {
    console.error("Usage: npm run import -- --dir <path> [--database-url <url>]");
    process.exit(1);
  }

  const rootDir = path.resolve(args.dir);
  if (!fs.existsSync(rootDir) || !fs.statSync(rootDir).isDirectory()) {
    console.error(`✗  --dir is not a directory: ${rootDir}`);
    process.exit(1);
  }

  const connectionString = args.databaseUrl ?? process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("✗  No database connection. Pass --database-url or set DATABASE_URL in .env.local");
    process.exit(1);
  }

  const usingOverride = Boolean(args.databaseUrl);
  console.log(`Importing from: ${rootDir}`);
  console.log(`Database:       ${usingOverride ? "--database-url override" : ".env.local DATABASE_URL"}\n`);

  const client = postgres(connectionString);
  const db = drizzle(client, { schema: { feeds } });

  // Counters
  let inserted = 0;
  let skippedDuplicate = 0;   // row already exists for (feed, as_of)
  let skippedUnchanged = 0;   // payload identical to feed's latest row
  let skippedUnknown = 0;     // filename not in the feed registry
  let skippedBadJson = 0;     // file did not parse as JSON
  const insertedNames: string[] = [];

  try {
    // Dated subfolders, oldest first — so within a single run the "most recent
    // row" comparison sees rows we just inserted for earlier dates.
    const dateFolders = fs
      .readdirSync(rootDir)
      .filter((name) => {
        const full = path.join(rootDir, name);
        return fs.statSync(full).isDirectory() && folderDateToAsOf(name) !== null;
      })
      .sort(); // YYYY-MM-DD sorts chronologically as strings

    if (dateFolders.length === 0) {
      console.log("No dated (YYYY-MM-DD) subfolders found. Nothing to import.");
    }

    for (const folder of dateFolders) {
      const asOf = folderDateToAsOf(folder)!;
      const folderPath = path.join(rootDir, folder);
      const files = fs.readdirSync(folderPath).filter((f) => f.endsWith(".json")).sort();

      for (const filename of files) {
        const feedName = filename.replace(/\.json$/, "");

        if (!FEED_REGISTRY.has(feedName)) {
          console.log(`⏭  ${folder}/${filename} — not in feed registry`);
          skippedUnknown++;
          continue;
        }

        const filePath = path.join(folderPath, filename);
        let payload: unknown;
        try {
          payload = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        } catch {
          console.log(`⚠  ${folder}/${filename} — invalid JSON, skipped`);
          skippedBadJson++;
          continue;
        }

        // 1) Exact (feed_name, as_of) already present?
        const existing = await db
          .select({ id: feeds.id })
          .from(feeds)
          .where(and(eq(feeds.feedName, feedName), eq(feeds.asOf, asOf)))
          .limit(1);
        if (existing.length > 0) {
          console.log(`⏭  ${folder}/${filename} — row already exists for ${feedName} @ ${folder}`);
          skippedDuplicate++;
          continue;
        }

        // 2) Identical to the row already in effect as of this date? We compare
        //    against the most recent row at or before this file's as_of (not the
        //    global latest) so re-running the import stays idempotent even after
        //    a later-dated change has landed. On an in-order backfill this is the
        //    feed's most recent row, exactly as intended for weekly-copied-daily.
        const inEffect = await db
          .select({ payload: feeds.payload })
          .from(feeds)
          .where(and(eq(feeds.feedName, feedName), lte(feeds.asOf, asOf)))
          .orderBy(desc(feeds.asOf), desc(feeds.id))
          .limit(1);
        if (inEffect.length > 0 && canonical(inEffect[0].payload) === canonical(payload)) {
          console.log(`⏭  ${folder}/${filename} — unchanged vs prior ${feedName} row`);
          skippedUnchanged++;
          continue;
        }

        // 3) Insert.
        await db.insert(feeds).values({ feedName, asOf, payload });
        console.log(`✓  ${folder}/${filename} → feed="${feedName}" as_of=${folder}`);
        inserted++;
        insertedNames.push(`${feedName} @ ${folder}`);
      }
    }
  } finally {
    await client.end();
  }

  const skippedTotal = skippedDuplicate + skippedUnchanged + skippedUnknown + skippedBadJson;
  console.log("\n──────── Import summary ────────");
  console.log(`Inserted:            ${inserted}`);
  console.log(`Skipped (total):     ${skippedTotal}`);
  console.log(`  · duplicate as_of: ${skippedDuplicate}`);
  console.log(`  · unchanged:       ${skippedUnchanged}`);
  console.log(`  · unknown feed:    ${skippedUnknown}`);
  console.log(`  · invalid JSON:    ${skippedBadJson}`);
  console.log("────────────────────────────────");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
