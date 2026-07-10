import { db } from "@/db";
import { feeds } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import type { Feed } from "@/db/schema";

export async function fetchLatest(feedName: string): Promise<Feed | null> {
  const rows = await db
    .select()
    .from(feeds)
    .where(eq(feeds.feedName, feedName))
    .orderBy(desc(feeds.asOf))
    .limit(1);
  return rows[0] ?? null;
}

/** Consistent "Last Refreshed DD/MM/YYYY" label used on every section heading. */
export function formatLastRefreshed(asOf: Date | string | null | undefined): string | null {
  if (!asOf) return null;
  const d = new Date(asOf);
  if (isNaN(d.getTime())) return null;
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `Last Refreshed ${mm}/${dd}/${yyyy}`;
}
