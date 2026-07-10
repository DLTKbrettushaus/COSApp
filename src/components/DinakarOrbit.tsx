import { SectionHead } from "./SectionHead";
import { StatusDot } from "./StatusDot";
import { formatRefreshed } from "@/lib/db-helpers";

interface Source { label: string; url?: string | null; date?: string }
interface Ask {
  label: string;
  detail: string;
  status: string;
  age_days?: number;
  needs?: string;
  evidence?: string;
  sources?: Source[];
}
interface ActiveQuestion {
  label: string;
  detail: string;
  intensity: string;
  prep?: string;
  evidence?: string;
  sources?: Source[];
}
interface RadarItem {
  label: string;
  detail: string;
  why_now?: string;
  evidence?: string;
}
interface StandingPriority {
  label: string;
  pulse?: string;
}

interface Payload {
  orbit_status?: string;
  orbit_status_reason?: string;
  open_asks?: Ask[];
  active_questions?: Ask[] | ActiveQuestion[];
  on_radar?: RadarItem[];
  standing_priorities?: StandingPriority[];
}

const AGE_COLOR: Record<string, string> = {
  overdue: "#EF4444",
  aging: "#F59E0B",
  fresh: "#10B981",
};

const INTENSITY_STYLE: Record<string, { bg: string; color: string }> = {
  rising: { bg: "rgba(239,68,68,0.12)", color: "#B91C1C" },
  steady: { bg: "rgba(107,117,133,0.12)", color: "#374151" },
  new: { bg: "rgba(20,184,177,0.12)", color: "#0F766E" },
};

export function DinakarOrbit({ payload, asOf }: { payload: Payload; asOf: Date | null }) {
  return (
    <section>
      <SectionHead title="Dinakar's" em="orbit" meta={formatRefreshed(asOf)} />

      {/* Status */}
      {payload.orbit_status_reason && (
        <div className="flex items-start gap-2 mb-4 rounded-lg px-3 py-2"
          style={{ background: "#FFFFFF", boxShadow: "0 1px 2px rgba(0,37,108,0.06)" }}>
          <StatusDot status={payload.orbit_status ?? "amber"} size={12} />
          <span style={{ fontSize: "13px", color: "#1A2233" }}>{payload.orbit_status_reason}</span>
        </div>
      )}

      <div className="flex flex-col gap-5">
        {/* Open asks */}
        {payload.open_asks && payload.open_asks.length > 0 && (
          <OrbitBucket title="Open asks">
            {payload.open_asks.map((ask, i) => (
              <AskItem key={i} ask={ask} />
            ))}
          </OrbitBucket>
        )}

        {/* Active / recurring questions */}
        {payload.active_questions && payload.active_questions.length > 0 && (
          <OrbitBucket title="Recurring questions">
            {(payload.active_questions as ActiveQuestion[]).map((q, i) => (
              <div key={i} className="rounded-lg px-3 py-2" style={{ background: "#F4F6FB" }}>
                <div className="flex items-baseline justify-between gap-3 mb-1">
                  <span className="font-semibold" style={{ fontSize: "12.5px", color: "#00256C" }}>{q.label}</span>
                  {q.intensity && (
                    <span
                      className="shrink-0 font-bold uppercase"
                      style={{
                        fontSize: "9px",
                        letterSpacing: "0.08em",
                        padding: "2px 6px",
                        borderRadius: "6px",
                        ...(INTENSITY_STYLE[q.intensity] ?? INTENSITY_STYLE.steady),
                      }}
                    >
                      {q.intensity}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: "12px", color: "#1A2233", lineHeight: 1.5 }}>{q.detail}</p>
                {q.prep && (
                  <p className="mt-1 italic" style={{ fontSize: "11px", color: "#6B7585" }}>Prep: {q.prep}</p>
                )}
                {q.evidence && (
                  <blockquote className="mt-1 pl-2" style={{ borderLeft: "2px solid #5BC2E7", fontSize: "11px", color: "#6B7585", fontStyle: "italic" }}>
                    "{q.evidence}"
                  </blockquote>
                )}
              </div>
            ))}
          </OrbitBucket>
        )}

        {/* On radar */}
        {payload.on_radar && payload.on_radar.length > 0 && (
          <OrbitBucket title="On radar">
            {payload.on_radar.map((r, i) => (
              <div key={i} className="rounded-lg px-3 py-2" style={{ background: "#F4F6FB" }}>
                <div className="font-semibold mb-1" style={{ fontSize: "12.5px", color: "#00256C" }}>{r.label}</div>
                <p style={{ fontSize: "12px", color: "#1A2233", lineHeight: 1.5 }}>{r.detail}</p>
                {r.why_now && (
                  <p className="mt-1" style={{ fontSize: "11px", color: "#6B7585" }}>Why now: {r.why_now}</p>
                )}
              </div>
            ))}
          </OrbitBucket>
        )}

        {/* Standing priorities */}
        {payload.standing_priorities && payload.standing_priorities.length > 0 && (
          <OrbitBucket title="Standing priorities">
            {payload.standing_priorities.map((p, i) => (
              <div key={i} className="rounded-lg px-3 py-2" style={{ background: "#F4F6FB" }}>
                <div className="font-semibold mb-0.5" style={{ fontSize: "12.5px", color: "#00256C" }}>{p.label}</div>
                {p.pulse && <p style={{ fontSize: "12px", color: "#6B7585", lineHeight: 1.5 }}>{p.pulse}</p>}
              </div>
            ))}
          </OrbitBucket>
        )}
      </div>
    </section>
  );
}

function OrbitBucket({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div
      className="rounded-xl p-4"
      style={{ background: "#FFFFFF", boxShadow: "0 1px 2px rgba(0,37,108,0.06)" }}
    >
      <div className="font-bold uppercase mb-3" style={{ fontSize: "11px", letterSpacing: "0.06em", color: "#00256C" }}>
        {title}
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

function AskItem({ ask }: { ask: Ask }) {
  const ageColor = AGE_COLOR[ask.status] ?? "#6B7585";
  return (
    <div
      className="rounded-lg px-3 py-2"
      style={{ borderLeft: `3px solid ${ageColor}`, background: "#F4F6FB" }}
    >
      <div className="flex items-baseline justify-between gap-3 mb-1">
        <span className="font-semibold" style={{ fontSize: "12.5px", color: "#00256C" }}>{ask.label}</span>
        <span className="shrink-0 font-bold" style={{ fontSize: "10px", color: ageColor, textTransform: "uppercase" }}>
          {ask.status}{ask.age_days != null ? ` · ${ask.age_days}d` : ""}
        </span>
      </div>
      <p style={{ fontSize: "12px", color: "#1A2233", lineHeight: 1.5 }}>{ask.detail}</p>
      {ask.needs && (
        <p className="mt-1.5 font-medium" style={{ fontSize: "12px", color: "#6B7585" }}>Needs: {ask.needs}</p>
      )}
      {ask.evidence && (
        <blockquote className="mt-1 pl-2" style={{ borderLeft: "2px solid #5BC2E7", fontSize: "11px", color: "#6B7585", fontStyle: "italic" }}>
          "{ask.evidence}"
        </blockquote>
      )}
    </div>
  );
}
