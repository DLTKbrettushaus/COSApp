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
  const pct = (today.getTime() - TL_START.getTime()) / 86_400_000 / TL_DAYS * 100;
  return Math.max(0, Math.min(100, pct));
}

/* ── Lifecycle colours ──────────────────────────────────────── */
const LC_COLORS: Record<string, string> = {
  "Planning":                   "#64748b",
  "Development":                "#d97706",
  "RC / Handoff":               "#a16207",
  "Cloud Certification":        "#7c3aed",
  "On-prem GA + Availability":  "#0891b2",
  "Cloud Cohort Rollout":       "#2563eb",
  "Complete":                   "#1a7f52",
};

/* ── Types ──────────────────────────────────────────────────── */
interface Milestone {
  rc_handoff?: string;
  on_prem_ga?: string;
  cloud_certification?: { start: string; finish: string };
  customer_availability?: { start: string; finish: string };
}
interface Cohort { name: string; date: string; state: "complete" | "upcoming" }
interface Release {
  version: string; label?: string; draft?: boolean;
  lifecycle_stage?: string; lifecycle_index?: number; lifecycle_total?: number;
  window?: { start: string; finish: string };
  milestones?: Milestone;
  cohorts?: Cohort[];
  cohort_progress?: { complete: number; total: number };
  next_up?: string;
}
interface Meta {
  title?: string; product?: string; as_of?: string; last_refreshed?: string;
  lifecycle?: string[]; notes?: string[];
}
interface Payload { meta?: Meta; headline?: string; releases?: Release[]; horizon?: unknown[] }

/* ── Quarter axis labels (TL_START=Dec 2025, TL_END=Aug 2027) ─ */
const QUARTER_LABELS = [
  { label: "2025 Q4", pct: toPercent("2025-12-01") },
  { label: "2026 Q1", pct: toPercent("2026-01-01") },
  { label: "2026 Q2", pct: toPercent("2026-04-01") },
  { label: "2026 Q3", pct: toPercent("2026-07-01") },
  { label: "2026 Q4", pct: toPercent("2026-10-01") },
  { label: "2027 Q1", pct: toPercent("2027-01-01") },
  { label: "2027 Q2", pct: toPercent("2027-04-01") },
  { label: "2027 Q3", pct: toPercent("2027-07-01") },
];

function lcColor(stage?: string): string {
  return LC_COLORS[stage ?? ""] ?? "#6B7585";
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* "2026-05-23" → "May 23" (parsed as UTC to avoid TZ off-by-one) */
function shortDate(dateStr?: string): string {
  if (!dateStr) return "";
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (isNaN(d.getTime())) return "";
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

/* "Cohort #1" → "#1" (falls back to the full name if no "#" present) */
function cohortShort(name: string): string {
  const hash = name.indexOf("#");
  return hash >= 0 ? name.slice(hash) : name;
}

export function ReleaseTimeline({ payload, asOf }: { payload: Payload; asOf: Date | null }) {
  const { meta, headline, releases = [] } = payload;

  const lifecyclePhases: string[] = meta?.lifecycle ?? [];
  const notes: string[] = meta?.notes ?? [];
  const todayPct = todayPercent();

  const asOfLabel = meta?.last_refreshed
    ? formatRefreshed(new Date(meta.last_refreshed))
    : formatRefreshed(asOf);

  return (
    <section>
      <SectionHead title="Roadmaps &amp;" em="timelines" meta={asOfLabel} />

      <div className="rt-wrap">
        {/* ── Headline ────────────────────────────────────────── */}
        {headline && <div className="rt-headline">{headline}</div>}

        {/* ── Legend / phase key ──────────────────────────────── */}
        {lifecyclePhases.length > 0 && (
          <div className="rt-legend">
            {lifecyclePhases.map((phase, i) => (
              <div key={i} className="rt-lg">
                <div className="rt-sw" style={{ background: lcColor(phase) }} />
                {phase}
              </div>
            ))}
            <div className="rt-lg">
              <div className="rt-cdot" style={{ background: "#c8102e" }} />
              Today
            </div>
          </div>
        )}

        {/* ── Rolling Gantt timeline ───────────────────────────── */}
        {releases.length > 0 && (
          <div className="rt-block">
            <div className="rt-h2">Rolling Timeline · {meta?.product ?? "Vantagepoint"}</div>

            {/* Axis row */}
            <div className="rt-tl-axis">
              <div className="rt-axl" />
              <div className="rt-lt">
                {QUARTER_LABELS.map((q, i) => (
                  <span
                    key={i}
                    style={{
                      position: "absolute",
                      left: `${q.pct}%`,
                      fontSize: "10px",
                      color: "#9AA3B0",
                      transform: "translateX(-50%)",
                      top: "2px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {q.label}
                  </span>
                ))}
              </div>
            </div>

            {/* One rt-lane row per release — grid lines + today inside rt-lt */}
            {releases.map((rel, i) => {
              const ms = rel.milestones;
              const color = lcColor(rel.lifecycle_stage);

              const winStart  = rel.window?.start;
              const rcHandoff = ms?.rc_handoff;
              const winFinish = rel.window?.finish;
              const onPremGa  = ms?.on_prem_ga;
              const ccStart   = ms?.cloud_certification?.start;
              const ccFinish  = ms?.cloud_certification?.finish;
              const caStart   = ms?.customer_availability?.start;
              const caFinish  = ms?.customer_availability?.finish;

              const devLeft  = winStart  ? toPercent(winStart)  : null;
              const rcPct    = rcHandoff ? toPercent(rcHandoff) : null;
              const devWidth = devLeft != null && rcPct != null ? rcPct - devLeft : null;

              const relLeft  = rcPct;
              const relRight = winFinish ? toPercent(winFinish) : null;
              const relWidth = relLeft != null && relRight != null ? relRight - relLeft : null;

              const ccLeft  = ccStart  ? toPercent(ccStart)  : null;
              const ccRight = ccFinish ? toPercent(ccFinish) : null;
              const ccWidth = ccLeft != null && ccRight != null ? ccRight - ccLeft : null;

              const caLeft  = caStart  ? toPercent(caStart)  : null;
              const caRight = caFinish ? toPercent(caFinish) : null;
              const caWidth = caLeft != null && caRight != null ? caRight - caLeft : null;

              const gaPct = onPremGa ? toPercent(onPremGa) : null;

              return (
                <div key={i} className="rt-lane">
                  <div className="rt-ll">
                    <b>{rel.version}</b>
                    {rel.draft && <span style={{ color: "#9AA3B0", fontSize: "9px" }}>draft</span>}
                  </div>
                  {/* rt-lt is position:relative and constrained to rt-lane height (34px) */}
                  <div className="rt-lt">
                    {/* Grid lines — contained within rt-lt (top:0/bottom:0 = 34px) */}
                    {QUARTER_LABELS.map((q, j) => (
                      <div key={j} className="rt-gl" style={{ left: `${q.pct}%` }} />
                    ))}
                    {/* Today line */}
                    <div className="rt-today" style={{ left: `${todayPct}%` }} />

                    {/* Dev bar: window.start → rc_handoff */}
                    {devLeft != null && devWidth != null && devWidth > 0.1 && (
                      <div className="rt-seg rt-dev" style={{ left: `${devLeft}%`, width: `${devWidth}%` }} />
                    )}
                    {/* Release bar: rc_handoff → window.finish */}
                    {relLeft != null && relWidth != null && relWidth > 0.1 && (
                      <div
                        className="rt-seg rt-rel"
                        style={{ left: `${relLeft}%`, width: `${relWidth}%`, background: color }}
                      />
                    )}
                    {/* Cloud cert bar */}
                    {ccLeft != null && ccWidth != null && ccWidth > 0.1 && (
                      <div
                        className="rt-seg"
                        style={{
                          left: `${ccLeft}%`, width: `${ccWidth}%`,
                          background: lcColor("Cloud Certification"),
                          position: "absolute", top: "50%", transform: "translateY(-50%)",
                          height: "11px", borderRadius: "6px", zIndex: 2,
                        }}
                      />
                    )}
                    {/* Customer availability / cohort rollout bar */}
                    {caLeft != null && caWidth != null && caWidth > 0.1 && (
                      <div
                        className="rt-seg"
                        style={{
                          left: `${caLeft}%`, width: `${caWidth}%`,
                          background: lcColor("Cloud Cohort Rollout"),
                          position: "absolute", top: "50%", transform: "translateY(-50%)",
                          height: "11px", borderRadius: "6px", zIndex: 2,
                        }}
                      />
                    )}
                    {/* On-prem GA diamond */}
                    {gaPct != null && (
                      <div className="rt-ga" style={{ left: `${gaPct}%` }} title="On-prem GA" />
                    )}
                    {/* Cohort dots */}
                    {(rel.cohorts ?? []).map((c, j) => {
                      const cPct = toPercent(c.date);
                      if (cPct < 0 || cPct > 100) return null;
                      return (
                        <div
                          key={j}
                          className={`rt-coh ${c.state === "complete" ? "rt-done" : "rt-up"}`}
                          style={{ left: `${cPct}%` }}
                          title={`${c.name} — ${c.date}`}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Release cards grid ────────────────────────────── */}
        {releases.length > 0 && (
          <div className="rt-block">
            <div className="rt-h2">Release Detail · {meta?.product ?? "Vantagepoint"}</div>
            <div className="rt-grid">
              {releases.map((rel, i) => {
                const stage = rel.lifecycle_stage ?? "Planning";
                const color = lcColor(stage);
                const prog  = rel.cohort_progress;
                const total = rel.lifecycle_total ?? 6;
                const idx   = rel.lifecycle_index ?? 0;
                const ms    = rel.milestones;

                return (
                  <div
                    key={i}
                    className="rt-card"
                    style={{ "--c": color } as React.CSSProperties}
                  >
                    <div className="rt-ch">
                      <div className="rt-ver">{rel.version}</div>
                      <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                        {rel.draft && (
                          <span className="rt-badge" style={{ background: "#64748b" }}>draft</span>
                        )}
                        <span className="rt-badge" style={{ background: color }}>{stage}</span>
                      </div>
                    </div>

                    {/* Lifecycle progress dots */}
                    <div className="rt-track">
                      {Array.from({ length: total + 1 }, (_, j) => (
                        <div
                          key={j}
                          className={`rt-st${j === idx ? " rt-cur" : ""}`}
                          style={j < idx ? { background: color } : undefined}
                        />
                      ))}
                    </div>

                    <div className="rt-kvs">
                      {rel.window && (
                        <div className="rt-kv">
                          <span>Window</span>
                          <b>{rel.window.start} – {rel.window.finish}</b>
                        </div>
                      )}
                      {ms?.rc_handoff && (
                        <div className="rt-kv">
                          <span>RC Handoff</span>
                          <b>{ms.rc_handoff}</b>
                        </div>
                      )}
                      {ms?.cloud_certification ? (
                        <div className="rt-kv">
                          <span>Cloud Cert</span>
                          <b>{ms.cloud_certification.start} – {ms.cloud_certification.finish}</b>
                        </div>
                      ) : (
                        <div className="rt-kv">
                          <span>Cloud Cert</span>
                          <b style={{ color: "#9AA3B0" }}>—</b>
                        </div>
                      )}
                      {ms?.on_prem_ga && (
                        <div className="rt-kv">
                          <span>On-prem GA</span>
                          <b>{ms.on_prem_ga}</b>
                        </div>
                      )}
                      {ms?.customer_availability && (
                        <div className="rt-kv">
                          <span>Availability</span>
                          <b>{ms.customer_availability.start} – {ms.customer_availability.finish}</b>
                        </div>
                      )}
                    </div>

                    {rel.cohorts && rel.cohorts.length > 0 && (
                      <div className="rt-cohorts">
                        <div className="rt-clabel">
                          Cohorts {prog ? `${prog.complete}/${prog.total}` : ""}
                        </div>
                        <div className="rt-chips">
                          {rel.cohorts.map((c, j) => (
                            <span
                              key={j}
                              className={`rt-chip ${c.state === "complete" ? "rt-cc-done" : "rt-cc-up"}`}
                            >
                              {cohortShort(c.name)} — {shortDate(c.date)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {rel.next_up && (
                      <div className="rt-nextup">
                        <span>Next up</span>{rel.next_up}
                      </div>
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
            <ul>
              {notes.map((n, i) => <li key={i}>{n}</li>)}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
