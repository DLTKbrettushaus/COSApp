import { db } from "@/db";
import { feeds } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { Masthead } from "@/components/Masthead";
import { TabNav } from "@/components/TabNav";
import { TopSignals } from "@/components/TopSignals";

export const dynamic = "force-dynamic";

interface CosSignalsPayload {
  last_refreshed?: string;
  window?: { start: string; end: string; days_found: number };
  items?: Array<{ priority: "high" | "med" | "low"; headline: string; body: string; tag: string }>;
  changes?: string[];
}

export default async function BriefingPage() {
  const row = await db
    .select()
    .from(feeds)
    .where(eq(feeds.feedName, "cos-signals"))
    .orderBy(desc(feeds.asOf))
    .limit(1)
    .then((rows) => rows[0] ?? null);

  const payload = row?.payload as CosSignalsPayload | null;

  return (
    <>
      <Masthead payload={payload} asOf={row?.asOf ?? null} />
      <TabNav active="briefing" />
      <main>
        <div className="max-w-[1240px] mx-auto px-14 py-12">
          {payload?.items ? (
            <TopSignals signals={payload.items} asOf={row?.asOf ?? null} window={payload.window} />
          ) : (
            <div className="rounded-xl p-8 text-center" style={{ background: "#FFFFFF", color: "#6B7585" }}>
              <p className="text-lg font-medium mb-2">No signals loaded yet.</p>
              <p className="text-sm font-mono">Run: npm run load-fixtures</p>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
