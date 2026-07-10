import { Masthead } from "@/components/Masthead";
import { TabNav } from "@/components/TabNav";
import { ReleaseTimeline } from "@/components/ReleaseTimeline";
import { fetchLatest } from "@/lib/db-helpers";

export const dynamic = "force-dynamic";

export default async function RoadmapPage() {
  const row = await fetchLatest("release-timeline");
  const cosRow = await fetchLatest("cos-signals");

  return (
    <>
      <Masthead payload={cosRow?.payload ?? null} asOf={cosRow?.asOf ?? null} />
      <TabNav active="roadmap" />
      <main>
        <div className="max-w-[1240px] mx-auto px-14 py-12">
          {row ? (
            <ReleaseTimeline payload={row.payload as Parameters<typeof ReleaseTimeline>[0]["payload"]} asOf={row.asOf} />
          ) : (
            <div
              className="rounded-xl p-10 text-center"
              style={{ border: "2px dashed #E3E8F1", color: "#6B7585" }}
            >
              <p className="font-semibold text-lg mb-1">No data yet</p>
              <p className="text-sm">Run <code>npm run load-fixtures</code> to load the release-timeline feed.</p>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
