import { Masthead } from "@/components/Masthead";
import { TabNav } from "@/components/TabNav";
import { SectionHead } from "@/components/SectionHead";

export default function InterlockPage() {
  return (
    <>
      <Masthead payload={null} asOf={null} />
      <TabNav active="interlock" />
      <main>
        <div className="max-w-[1240px] mx-auto px-14 py-12">
          <SectionHead title="Interlock" em="signals" />
          <div
            className="rounded-xl p-10 text-center"
            style={{ border: "2px dashed #E3E8F1", color: "#6B7585" }}
          >
            <p className="font-semibold text-lg mb-1">Feeder not yet built</p>
            <p className="text-sm">
              Top sales asks and movement since last interlock. Hooks into the aeps-interlock-prep skill output.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
