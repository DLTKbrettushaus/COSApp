import { fetchLatest } from "@/lib/db-helpers";
import { Masthead } from "@/components/Masthead";
import { TabNav } from "@/components/TabNav";
import { AiSdlc } from "@/components/AiSdlc";

export const dynamic = "force-dynamic";

export default async function AiSdlcPage() {
  const row = await fetchLatest("ai-sdlc");

  return (
    <>
      <Masthead payload={null} asOf={null} />
      <TabNav active="ai-sdlc" />
      <main>
        <div className="max-w-[1240px] mx-auto px-14 py-12">
          {row?.payload ? (
            <AiSdlc payload={row.payload as Record<string, unknown>} asOf={row.asOf} />
          ) : (
            <EmptyFeed feedName="ai-sdlc" />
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
