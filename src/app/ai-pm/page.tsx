import { fetchLatest } from "@/lib/db-helpers";
import { Masthead } from "@/components/Masthead";
import { TabNav } from "@/components/TabNav";
import { AiPmPulse } from "@/components/AiPmPulse";

export const dynamic = "force-dynamic";

export default async function AiPmPage() {
  const row = await fetchLatest("ai-pm-trends");

  return (
    <>
      <Masthead payload={null} asOf={null} />
      <TabNav active="ai-pm" />
      <main>
        <div className="max-w-[1240px] mx-auto px-14 py-12">
          {row?.payload ? (
            <AiPmPulse payload={row.payload as Record<string, unknown>} asOf={row.asOf} />
          ) : (
            <EmptyFeed feedName="ai-pm-trends" />
          )}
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
