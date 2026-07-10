import { fetchLatest } from "@/lib/db-helpers";
import { Masthead } from "@/components/Masthead";
import { TabNav } from "@/components/TabNav";
import { TopSignals } from "@/components/TopSignals";
import { ReleaseReadiness } from "@/components/ReleaseReadiness";

export const dynamic = "force-dynamic";

interface CosSignalsPayload {
  window?: { start: string; end: string; days_found: number };
  items?: Array<{ priority: "high" | "med" | "low"; headline: string; body: string; tag: string }>;
  changes?: string[];
}

export default async function BriefingPage() {
  const [signalsRow, rrRow] = await Promise.all([
    fetchLatest("cos-signals"),
    fetchLatest("release-readiness"),
  ]);

  const signalsPayload = signalsRow?.payload as CosSignalsPayload | null;

  return (
    <>
      <Masthead payload={signalsPayload} asOf={signalsRow?.asOf ?? null} />
      <TabNav active="briefing" />
      <main>
        <div className="max-w-[1240px] mx-auto px-14 py-12">
          <div className="grid grid-cols-12 gap-x-11 gap-y-8">
            {/* Left: Top Signals — 7 columns */}
            <div className="col-span-7">
              {signalsPayload?.items ? (
                <TopSignals
                  signals={signalsPayload.items}
                  asOf={signalsRow?.asOf ?? null}
                  window={signalsPayload.window}
                />
              ) : (
                <EmptyFeed feedName="cos-signals" />
              )}
            </div>

            {/* Right: Release Readiness — 5 columns */}
            <div className="col-span-5">
              {rrRow?.payload ? (
                <ReleaseReadiness payload={rrRow.payload as Record<string, unknown>} asOf={rrRow.asOf} />
              ) : (
                <EmptyFeed feedName="release-readiness" />
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

function EmptyFeed({ feedName }: { feedName: string }) {
  return (
    <div className="rounded-xl p-8 text-center" style={{ background: "#FFFFFF", color: "#6B7585" }}>
      <p className="font-medium mb-1">No data for {feedName}</p>
      <p className="text-sm font-mono">npm run load-fixtures</p>
    </div>
  );
}
