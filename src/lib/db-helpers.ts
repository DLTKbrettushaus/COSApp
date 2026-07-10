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

export function formatRefreshed(asOf: Date | null): string | null {
  if (!asOf) return null;
  return new Date(asOf).toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
