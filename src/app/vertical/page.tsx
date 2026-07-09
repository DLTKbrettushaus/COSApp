import { fetchLatest } from "@/lib/db-helpers";
import { Masthead } from "@/components/Masthead";
import { TabNav } from "@/components/TabNav";
import { VerticalPerformance } from "@/components/VerticalPerformance";

export const dynamic = "force-dynamic";

export default async function VerticalPage() {
  const row = await fetchLatest("vertical-performance");

  return (
    <>
      <Masthead payload={null} asOf={null} />
      <TabNav active="vertical" />
      <main>
        <div className="max-w-[1240px] mx-auto px-14 py-12">
          {row?.payload ? (
            <VerticalPerformance payload={row.payload as Record<string, unknown>} asOf={row.asOf} />
          ) : (
            <EmptyFeed feedName="vertical-performance" />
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
