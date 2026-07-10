import { SectionHead } from "./SectionHead";
import { formatRefreshed } from "@/lib/db-helpers";

/* ── Date math ──────────────────────────────────────────────── */
const TL_START = new Date("2025-12-01");
const TL_END   = new Date("2027-08-01");
const TL_DAYS  = (TL_END.getTime() - TL_START.getTime()) / 86_400_000;

function toPercent(dateStr: string): number {
  const d = new Date(dateStr);
  const pct = (d.getTime() - TL_START.getTime()) / 86_400_000 / TL_DAYS * 100;
  return Math.max(0, Math.min(100, pct));
}

function todayPercent(): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return toPercent(today.toISOString());
}

/* ── Lifecycle colours ──────────────────────────────────────── */
const LC_COLORS: Record<string, string> = {
  Planning:               "#64748b",
  Development:            "#d97706",
  "RC/Handoff":           "#a16207",
  "Cloud Certification":  "#7c3aed",
  "On-prem GA":           "#0891b2",
  Availability:           "#0891b2",
  "Cloud Cohort Rollout": "#2563eb",
  Complete:               "#1a7f52",
};

/* ── Types ──────────────────────────────────────────────────── */
interface Milestone { rc_handoff?: string; on_prem_ga?: string; cloud_certification?: { start: string; finish: string }; customer_availability?: { start: string; finish: string } }
interface Cohort     { name: string; date: string; state: "complete" | "upcoming" }
interface Release {
  version: string; label: string; draft?: boolean;
  lifecycle_stage?: string; lifecycle_index?: number; lifecycle_total?: number;
  window?: { start: string; finish: string };
  milestones?: Milestone;
  cohorts?: Cohort[];
  cohort_progress?: { complete: number; total: number };
  next_up?: string;
}
interface LifecycleDef { stage: string; color: string; description?: string }
interface Meta { title?: string; product?: string; as_of?: string; last_refreshed?: string; lifecycle?: LifecycleDef[]; notes?: string[] }
interface Payload { meta?: Meta; headline?: string; releases?: Release[]; horizon?: unknown[] }

/* ── Helpers ─────────────────────────────────────────────────  */
function lcColor(stage?: string): string {
  if (!stage) return "#6B7585";
  return LC_COLORS[stage] ?? "#6B7585";
}

export function ReleaseTimeline({ payload, asOf }: { payload: Payload; asOf: Date | null }) {
  const { meta, headline, releases = [] } = payload;

  const lifecycleDefs: LifecycleDef[] = meta?.lifecycle ?? [];
  const notes: string[] = meta?.notes ?? [];
  const todayPct = todayPercent();

  const asOfLabel = meta?.last_refreshed
    ? formatRefreshed(new Date(meta.last_refreshed))
    : formatRefreshed(asOf);

  return (
    <section>
      <SectionHead title="Roadmaps &amp;" em="timelines" meta={asOfLabel} />

      <div className="rt-wrap">
        {/* Headline */}
        {headline && <div className="rt-headline">{headline}</div>}

        {/* Legend */}
        {lifecycleDefs.length > 0 && (
          <div className="rt-legend">
            {lifecycleDefs.map((lc, i) => (
              <div key={i} className="rt-lg">
                <div className="rt-sw" style={{ background: lc.color ?? lcColor(lc.stage) }} />
                {lc.stage}
              </div>
            ))}
            <div className="rt-lg">
              <div className="rt-cdot" />
              Today
            </div>
          </div>
        )}

        {/* ── Rolling timeline swim-lane chart ──────────────── */}
        {releases.length > 0 && (
          <div className="rt-block">
            <div className="rt-h2">Rolling Timeline · {meta?.product ?? "Vantagepoint"}</div>

            {/* Axis */}
            <div className="rt-tl-axis">
              {["2025 Q4", "2026 Q1", "2026 Q2", "2026 Q3", "2026 Q4", "2027 Q1", "2027 Q2", "2027 Q3"].map((lbl, i) => (
                <div key={i} className="rt-axl" style={{ left: `${i * (100 / 7)}%` }}>{lbl}</div>
              ))}
            </div>

            {/* Lanes */}
            <div className="rt-lane">
              {/* Grid lines */}
              <div className="rt-grid">
                {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
                  <div key={i} className="rt-gl" style={{ left: `${i * (100 / 7)}%` }} />
                ))}
              </div>

              {/* Today line */}
              <div className="rt-today" style={{ left: `${todayPct}%` }} />

              {releases.map((rel, i) => {
                const winStart = rel.window?.start;
                const winFinish = rel.window?.finish;
                const rcHandoff = rel.milestones?.rc_handoff;
                const cloudCertStart = rel.milestones?.cloud_certification?.start;
                const cloudCertFinish = rel.milestones?.cloud_certification?.finish;
                const onPremGa = rel.milestones?.on_prem_ga;
                const custAvailStart = rel.milestones?.customer_availability?.start;
                const custAvailFinish = rel.milestones?.customer_availability?.finish;

                /* Dev segment: window.start → rc_handoff */
                const devLeft  = winStart  ? toPercent(winStart) : null;
                const devRight = rcHandoff ? toPercent(rcHandoff) : null;
                const devWidth = devLeft != null && devRight != null ? devRight - devLeft : null;

                /* Release segment: rc_handoff → window.finish */
                const relLeft  = rcHandoff  ? toPercent(rcHandoff) : null;
                const relRight = winFinish  ? toPercent(winFinish) : null;
                const relWidth = relLeft != null && relRight != null ? relRight - relLeft : null;

                /* Cloud cert segment */
                const ccLeft  = cloudCertStart  ? toPercent(cloudCertStart) : null;
                const ccRight = cloudCertFinish ? toPercent(cloudCertFinish) : null;
                const ccWidth = ccLeft != null && ccRight != null ? ccRight - ccLeft : null;

                /* Cohort rollout */
                const caLeft  = custAvailStart  ? toPercent(custAvailStart) : null;
                const caRight = custAvailFinish ? toPercent(custAvailFinish) : null;
                const caWidth = caLeft != null && caRight != null ? caRight - caLeft : null;

                /* GA diamond */
                const gaPct = onPremGa ? toPercent(onPremGa) : null;

                /* Milestones label x (centred on dev segment or first known point) */
                const labelLeft = devLeft ?? relLeft ?? ccLeft ?? caLeft ?? 0;

                return (
                  <div key={i} className="rt-tl-track">
                    <div className="rt-ll">
                      <span className="rt-lt">{rel.version}</span>
                      {rel.draft && <span className="rt-ml rt-tl-today">draft</span>}
                    </div>
                    <div className="rt-tl-track" style={{ position: "relative", height: "22px" }}>
                      {/* Dev bar */}
                      {devLeft != null && devWidth != null && devWidth > 0 && (
                        <div
                          className="rt-seg rt-dev"
                          style={{ left: `${devLeft}%`, width: `${devWidth}%` }}
                          title="Development"
                        />
                      )}
                      {/* Release/RC bar */}
                      {relLeft != null && relWidth != null && relWidth > 0 && (
                        <div
                          className="rt-seg rt-rel"
                          style={{ left: `${relLeft}%`, width: `${relWidth}%` }}
                          title="RC → GA"
                        />
                      )}
                      {/* Cloud cert bar */}
                      {ccLeft != null && ccWidth != null && ccWidth > 0 && (
                        <div
                          className="rt-seg"
                          style={{ left: `${ccLeft}%`, width: `${ccWidth}%`, background: "#7c3aed", position: "absolute", top: "4px", height: "14px", borderRadius: "3px" }}
                          title="Cloud Certification"
                        />
                      )}
                      {/* Customer availability bar */}
                      {caLeft != null && caWidth != null && caWidth > 0 && (
                        <div
                          className="rt-seg"
                          style={{ left: `${caLeft}%`, width: `${caWidth}%`, background: "#2563eb", position: "absolute", top: "4px", height: "14px", borderRadius: "3px" }}
                          title="Cohort Rollout"
                        />
                      )}
                      {/* GA diamond */}
                      {gaPct != null && (
                        <div className="rt-ga" style={{ left: `${gaPct}%` }} title="On-prem GA" />
                      )}
                      {/* Version label over bar */}
                      <span className="rt-dtag" style={{ left: `${labelLeft + 0.5}%` }}>{rel.version}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Release cards grid ────────────────────────────── */}
        {releases.length > 0 && (
          <div className="rt-block">
            <div className="rt-h2">Release Detail · {meta?.product ?? "Vantagepoint"}</div>
            <div className="rt-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: "12px", position: "static" }}>
              {releases.map((rel, i) => {
                const stage = rel.lifecycle_stage ?? "Planning";
                const color = lcColor(stage);
                const prog = rel.cohort_progress;

                return (
                  <div key={i} className="rt-card">
                    <div className="rt-ch">
                      <div className="rt-ver">{rel.version}</div>
                      {rel.draft && <span className="rt-badge" style={{ background: "#64748b" }}>draft</span>}
                      <span className="rt-badge" style={{ background: color }}>{stage}</span>
                    </div>
                    <div className="rt-track" style={{ background: "#E3E8F1", borderRadius: "3px", height: "6px", margin: "6px 0" }}>
                      <div
                        className="rt-st"
                        style={{
                          width: `${rel.lifecycle_index != null && rel.lifecycle_total ? (rel.lifecycle_index / rel.lifecycle_total * 100) : 0}%`,
                          background: color,
                          height: "100%",
                          borderRadius: "3px",
                        }}
                      />
                    </div>

                    <div className="rt-kvs">
                      {rel.window && (
                        <div className="rt-kv">
                          <span className="rt-tlab">Window</span>
                          <span>{rel.window.start} – {rel.window.finish}</span>
                        </div>
                      )}
                      {rel.milestones?.rc_handoff && (
                        <div className="rt-kv">
                          <span className="rt-tlab">RC Handoff</span>
                          <span>{rel.milestones.rc_handoff}</span>
                        </div>
                      )}
                      {rel.milestones?.cloud_certification && (
                        <div className="rt-kv">
                          <span className="rt-tlab">Cloud Cert</span>
                          <span>{rel.milestones.cloud_certification.start} – {rel.milestones.cloud_certification.finish}</span>
                        </div>
                      )}
                      {rel.milestones?.on_prem_ga && (
                        <div className="rt-kv">
                          <span className="rt-tlab">On-prem GA</span>
                          <span>{rel.milestones.on_prem_ga}</span>
                        </div>
                      )}
                      {rel.milestones?.customer_availability && (
                        <div className="rt-kv">
                          <span className="rt-tlab">Availability</span>
                          <span>{rel.milestones.customer_availability.start} – {rel.milestones.customer_availability.finish}</span>
                        </div>
                      )}
                    </div>

                    {rel.cohorts && rel.cohorts.length > 0 && (
                      <div className="rt-cohorts">
                        <div className="rt-clabel">Cohorts {prog ? `${prog.complete}/${prog.total}` : ""}</div>
                        <div className="rt-chips">
                          {rel.cohorts.map((c, j) => (
                            <span key={j} className={`rt-chip ${c.state === "complete" ? "rt-cc-done" : "rt-cc-up"}`}>
                              {c.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {rel.next_up && (
                      <div className="rt-nextup">Next up → {rel.next_up}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Notes ─────────────────────────────────────────── */}
        {notes.length > 0 && (
          <div className="rt-foot">
            {notes.map((n, i) => (
              <div key={i}>• {n}</div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
