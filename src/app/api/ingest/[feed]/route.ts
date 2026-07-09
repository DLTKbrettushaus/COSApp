import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { feeds } from "@/db/schema";
import { FEED_REGISTRY } from "@/lib/feeds";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ feed: string }> }
) {
  const { feed } = await params;

  const key = req.headers.get("x-ingest-key");
  if (!key || key !== process.env.INGEST_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!FEED_REGISTRY.has(feed)) {
    return NextResponse.json({ error: `Unknown feed: ${feed}` }, { status: 400 });
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Body must be valid JSON" }, { status: 400 });
  }

  const asOf = extractAsOf(payload) ?? new Date();

  const [row] = await db
    .insert(feeds)
    .values({ feedName: feed, asOf, payload: payload as Record<string, unknown> })
    .returning({ id: feeds.id, asOf: feeds.asOf });

  return NextResponse.json({ id: row.id, as_of: row.asOf });
}

function extractAsOf(payload: unknown): Date | null {
  if (typeof payload !== "object" || payload === null) return null;
  const p = payload as Record<string, unknown>;
  const candidate = p.last_refreshed ?? p.as_of ?? p.date;
  if (typeof candidate === "string") {
    const d = new Date(candidate);
    if (!isNaN(d.getTime())) return d;
  }
  return null;
}
