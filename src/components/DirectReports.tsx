import { SectionHead } from "./SectionHead";
import { StatusDot } from "./StatusDot";
import { formatRefreshed } from "@/lib/db-helpers";

interface Topic { label: string; context: string }
interface Anecdote { hook: string; ask: string }
interface EscDecision { label: string; needs: string }
interface Upcoming { label: string; why_now: string }

interface Report {
  name: string;
  status: string;
  status_reason?: string;
  key_topics?: Topic[];
  personal_anecdote?: Anecdote;
  escalations_decisions?: EscDecision[];
  upcoming_topics?: Upcoming[];
}

interface Payload {
  window?: string;
  reports?: Report[];
}

export function DirectReports({ payload, asOf }: { payload: Payload; asOf: Date | null }) {
  return (
    <section>
      <SectionHead title="Direct" em="reports" meta={formatRefreshed(asOf)} />
      {payload.window && (
        <p className="italic mb-4" style={{ fontSize: "13px", color: "#6B7585" }}>{payload.window}</p>
      )}
      <div className="grid grid-cols-2 gap-4">
        {payload.reports?.map((r) => <ReportCard key={r.name} report={r} />)}
      </div>
    </section>
  );
}

function ReportCard({ report: r }: { report: Report }) {
  return (
    <div
      className="rounded-xl p-4 flex flex-col gap-3"
      style={{ background: "#FFFFFF", borderTop: "3px solid #14B8B1", boxShadow: "0 1px 2px rgba(0,37,108,0.06)" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5" style={{ borderBottom: "1px solid #E3E8F1" }}>
        <div className="flex items-center gap-2">
          <StatusDot status={r.status} />
          <span className="font-semibold" style={{ fontSize: "14px", color: "#00256C" }}>{r.name}</span>
        </div>
        {r.status_reason && (
          <span style={{ fontSize: "11px", color: "#6B7585", maxWidth: "55%" }}>{r.status_reason}</span>
        )}
      </div>

      {/* Key topics */}
      {r.key_topics && r.key_topics.length > 0 && (
        <Bucket label="Key topics">
          {r.key_topics.map((t, i) => (
            <li key={i}>
              <span className="font-medium" style={{ fontSize: "12px", color: "#00256C" }}>{t.label}</span>
              <span style={{ fontSize: "12px", color: "#6B7585" }}> — {t.context}</span>
            </li>
          ))}
        </Bucket>
      )}

      {/* Personal anecdote */}
      {r.personal_anecdote && (
        <div
          className="rounded-lg px-3 py-2"
          style={{ borderLeft: "3px solid #14B8B1", background: "rgba(20,184,177,0.06)" }}
        >
          <div className="font-medium mb-1" style={{ fontSize: "11px", color: "#0F766E" }}>Personal</div>
          <p className="font-medium" style={{ fontSize: "12px", color: "#1A2233" }}>{r.personal_anecdote.hook}</p>
          <p className="mt-0.5 italic" style={{ fontSize: "12px", color: "#6B7585" }}>{r.personal_anecdote.ask}</p>
        </div>
      )}

      {/* Escalations / decisions */}
      {r.escalations_decisions && r.escalations_decisions.length > 0 && (
        <Bucket label="Escalations / decisions">
          {r.escalations_decisions.map((e, i) => (
            <li key={i}>
              <span className="font-medium" style={{ fontSize: "12px", color: "#B91C1C" }}>{e.label}</span>
              <span style={{ fontSize: "12px", color: "#6B7585" }}> — {e.needs}</span>
            </li>
          ))}
        </Bucket>
      )}

      {/* Upcoming */}
      {r.upcoming_topics && r.upcoming_topics.length > 0 && (
        <Bucket label="Upcoming">
          {r.upcoming_topics.map((u, i) => (
            <li key={i}>
              <span className="font-medium" style={{ fontSize: "12px", color: "#00256C" }}>{u.label}</span>
              <span style={{ fontSize: "12px", color: "#6B7585" }}> — {u.why_now}</span>
            </li>
          ))}
        </Bucket>
      )}
    </div>
  );
}

function Bucket({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="font-bold uppercase mb-1.5" style={{ fontSize: "10px", letterSpacing: "0.08em", color: "#6B7585" }}>
        {label}
      </div>
      <ul className="flex flex-col gap-1.5 list-none">
        {children}
      </ul>
    </div>
  );
}
