import { SectionHead } from "./SectionHead";
import { StatusDot } from "./StatusDot";
import { formatRefreshed } from "@/lib/db-helpers";

interface Callout {
  tone: "positive" | "watch" | "negative";
  text: string;
}

interface Release {
  name: string;
  status: string;
  status_change?: string;
  impact?: string;
  product_manager?: string;
  rollout_window?: string;
  full_summary?: string;
  headline?: string;
}

interface Family {
  name: string;
  rollup_status: string;
  release_count: number;
  releases: Release[];
}

interface Payload {
  callouts?: Callout[];
  families?: Family[];
}

const CALLOUT_STYLE: Record<string, { border: string; bg: string }> = {
  positive: { border: "#10B981", bg: "rgba(16,185,129,0.06)" },
  watch: { border: "#F59E0B", bg: "rgba(245,158,11,0.06)" },
  negative: { border: "#EF4444", bg: "rgba(239,68,68,0.06)" },
};

const TREND_CHAR: Record<string, string> = {
  right: "→", up: "↑", down: "↓", left: "←",
};

export function ReleaseReadiness({ payload, asOf }: { payload: Payload; asOf: Date | null }) {
  return (
    <section>
      <SectionHead
        title="Release"
        em="readiness"
        meta={formatRefreshed(asOf)}
      />

      {/* Callouts */}
      {payload.callouts && payload.callouts.length > 0 && (
        <div className="flex flex-col gap-1.5 mb-5">
          {payload.callouts.map((c, i) => {
            const s = CALLOUT_STYLE[c.tone] ?? CALLOUT_STYLE.watch;
            return (
              <div
                key={i}
                className="rounded-lg px-3 py-2"
                style={{ borderLeft: `3px solid ${s.border}`, background: s.bg, fontSize: "12px", color: "#1A2233", lineHeight: 1.5 }}
              >
                {c.text}
              </div>
            );
          })}
        </div>
      )}

      {/* Release families */}
      {payload.families?.map((family) => (
        <div key={family.name} className="mb-5">
          <div className="flex items-center gap-2 mb-2">
            <StatusDot status={family.rollup_status} />
            <span className="font-semibold" style={{ fontSize: "13px", color: "#00256C" }}>{family.name}</span>
            <span style={{ fontSize: "11px", color: "#6B7585" }}>{family.release_count} releases</span>
          </div>
          <div className="flex flex-col gap-2">
            {family.releases.map((rel) => (
              <div
                key={rel.name}
                className="rounded-lg p-3"
                style={{
                  background: "#FFFFFF",
                  borderTop: `3px solid ${rel.status === "green" ? "#10B981" : rel.status === "red" ? "#EF4444" : "#F59E0B"}`,
                  boxShadow: "0 1px 2px rgba(0,37,108,0.06)",
                }}
              >
                <div className="flex items-baseline justify-between gap-2 mb-1">
                  <span className="font-semibold" style={{ fontSize: "12.5px", color: "#00256C" }}>
                    {rel.name}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {rel.status_change && (
                      <span style={{ fontSize: "12px", color: "#6B7585" }}>{TREND_CHAR[rel.status_change] ?? ""}</span>
                    )}
                    {rel.impact && (
                      <span
                        className="font-bold uppercase"
                        style={{
                          fontSize: "9px",
                          letterSpacing: "0.04em",
                          padding: "1px 6px",
                          borderRadius: "6px",
                          background: rel.impact === "high" ? "rgba(239,68,68,0.12)" : "rgba(245,158,11,0.12)",
                          color: rel.impact === "high" ? "#B91C1C" : "#B45309",
                        }}
                      >
                        {rel.impact} impact
                      </span>
                    )}
                  </div>
                </div>
                <p style={{ fontSize: "12px", color: "#1A2233", lineHeight: 1.5 }}>
                  {rel.full_summary ?? rel.headline ?? ""}
                </p>
                {(rel.product_manager ?? rel.rollout_window) && (
                  <p className="mt-1" style={{ fontSize: "11px", color: "#6B7585" }}>
                    {[rel.product_manager, rel.rollout_window].filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
