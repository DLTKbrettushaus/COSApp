import { Masthead } from "@/components/Masthead";
import { TabNav } from "@/components/TabNav";
import { SectionHead } from "@/components/SectionHead";

export default function RoadmapPage() {
  return (
    <>
      <Masthead payload={null} asOf={null} />
      <TabNav active="roadmap" />
      <main>
        <div className="max-w-[1240px] mx-auto px-14 py-12">
          <SectionHead title="Roadmaps &" em="timelines" />
          <div
            className="rounded-xl p-10 text-center"
            style={{ border: "2px dashed #E3E8F1", color: "#6B7585" }}
          >
            <p className="font-semibold text-lg mb-1">Coming in a future milestone</p>
            <p className="text-sm">
              The release-timeline feed is not yet registered. Timeline rendering will be added when the feed is wired up.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
