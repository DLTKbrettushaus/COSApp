import { fetchLatest } from "@/lib/db-helpers";
import { Masthead } from "@/components/Masthead";
import { TabNav } from "@/components/TabNav";
import { DirectReports } from "@/components/DirectReports";
import { DinakarOrbit } from "@/components/DinakarOrbit";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const [drRow, orbitRow] = await Promise.all([
    fetchLatest("direct-reports"),
    fetchLatest("dinakar-orbit"),
  ]);

  return (
    <>
      <Masthead payload={null} asOf={null} />
      <TabNav active="team" />
      <main>
        <div className="max-w-[1240px] mx-auto px-14 py-12">
          <div className="grid grid-cols-12 gap-x-11 gap-y-8">
            <div className="col-span-6">
              {drRow?.payload ? (
                <DirectReports payload={drRow.payload as Record<string, unknown>} asOf={drRow.asOf} />
              ) : (
                <EmptyFeed feedName="direct-reports" />
              )}
            </div>
            <div className="col-span-6">
              {orbitRow?.payload ? (
                <DinakarOrbit payload={orbitRow.payload as Record<string, unknown>} asOf={orbitRow.asOf} />
              ) : (
                <EmptyFeed feedName="dinakar-orbit" />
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
