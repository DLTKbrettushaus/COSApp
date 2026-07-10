import { SectionHead } from "./SectionHead";
import { StatusDot } from "./StatusDot";
import { formatRefreshed } from "@/lib/db-helpers";

interface MilestoneGate {
  name: string;
  date: string;
  owner: string;
  daysRemaining: number;
  daysClass: string;
  statusClass: string;
  openTaskCount: number;
  note: string;
}

interface Milestone {
  name: string;
  date_display: string;
  status: string;
  status_label: string;
  note: string;
}

interface Task {
  label: string;
  owner: string;
  due_display: string;
  status: string;
  status_label: string;
  age_display: string;
}

interface Risk {
  label: string;
  detail: string;
  severity: "high" | "med" | "low";
}

interface DiscussionPoint {
  label: string;
  detail: string;
}

interface Payload {
  status?: {
    dot?: string;
    overall_label?: string;
    headline?: string;
    next_milestone_display?: string;
  };
  milestoneGates?: MilestoneGate[];
  milestones?: Milestone[];
  open_tasks?: Task[];
  risks?: Risk[];
  discussion_points?: DiscussionPoint[];
}

const GATE_BORDER: Record<string, string> = {
  "status-green": "#10B981",
  "status-yellow": "#F59E0B",
  "status-red": "#EF4444",
};

const TASK_BORDER: Record<string, string> = {
  "in-progress": "#14B8B1",
  blocked: "#EF4444",
  open: "#E3E8F1",
  done: "#10B981",
};

const MILE_BORDER: Record<string, string> = {
  done: "#10B981",
  "on-track": "#10B981",
  "at-risk": "#F59E0B",
  missed: "#EF4444",
};

const RISK_BORDER: Record<string, string> = {
  high: "#EF4444",
  med: "#F59E0B",
  low: "#14B8B1",
};

export function AiSdlc({ payload, asOf }: { payload: Payload; asOf: Date | null }) {
  const { status, milestoneGates, milestones, open_tasks, risks, discussion_points } = payload;

  return (
    <section>
      <SectionHead title="AI-SDLC" em="initiative" meta={formatRefreshed(asOf)} />

      {/* Status head */}
      {status && (
        <div
          className="flex gap-3 items-start rounded-xl p-4 mb-4"
          style={{ background: "#FFFFFF", boxShadow: "0 1px 2px rgba(0,37,108,0.06)" }}
        >
          <StatusDot status={status.dot ?? "amber"} size={12} />
          <div>
            <div className="font-bold mb-1" style={{ fontSize: "13px", color: "#00256C" }}>
              {status.overall_label}
            </div>
            <p style={{ fontSize: "13px", color: "#1A2233", lineHeight: 1.55 }}>
              {status.headline}
            </p>
            {status.next_milestone_display && (
              <p className="mt-2 font-medium" style={{ fontSize: "12px", color: "#6B7585" }}>
                Next: {status.next_milestone_display}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Milestone gates strip */}
      {milestoneGates && milestoneGates.length > 0 && (
        <div className="mb-5">
          <div
            className="font-bold uppercase mb-2"
            style={{ fontSize: "10px", letterSpacing: "0.08em", color: "#6B7585" }}
          >
            Milestone Gates
          </div>
          <div className="flex gap-3 flex-wrap">
            {milestoneGates.map((g) => (
              <div
                key={g.name}
                className="flex-1 rounded-lg p-3"
                style={{
                  minWidth: "140px",
                  borderLeft: `3px solid ${GATE_BORDER[g.statusClass] ?? "#E3E8F1"}`,
                  background: "#FFFFFF",
                  boxShadow: "0 1px 2px rgba(0,37,108,0.06)",
                }}
              >
                <div className="font-semibold mb-1" style={{ fontSize: "12px", color: "#00256C" }}>
                  {g.name}
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="font-bold"
                    style={{
                      fontSize: "11px",
                      color: g.daysRemaining < 0 ? "#EF4444" : g.daysRemaining <= 2 ? "#F59E0B" : "#10B981",
                    }}
                  >
                    {g.daysRemaining < 0 ? `${Math.abs(g.daysRemaining)}d past` : g.daysRemaining === 0 ? "today" : `${g.daysRemaining}d`}
                  </span>
                  <span style={{ fontSize: "11px", color: "#6B7585" }}>{g.date} · {g.owner}</span>
                </div>
                {g.openTaskCount > 0 && (
                  <div style={{ fontSize: "11px", color: "#6B7585" }}>{g.openTaskCount} open tasks</div>
                )}
                <p className="mt-1" style={{ fontSize: "11px", color: "#6B7585", lineHeight: 1.45 }}>
                  {g.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2-column grid: milestones/tasks + risks/discussion */}
      <div className="grid grid-cols-2 gap-4">
        {/* Left column */}
        <div className="flex flex-col gap-4">
          {/* Milestones */}
          {milestones && milestones.length > 0 && (
            <Block title="Milestones">
              {milestones.map((m, i) => (
                <div
                  key={i}
                  className="rounded-lg px-3 py-2"
                  style={{ borderLeft: `3px solid ${MILE_BORDER[m.status] ?? "#E3E8F1"}`, background: "#F4F6FB" }}
                >
                  <div className="flex items-baseline justify-between gap-2 mb-0.5">
                    <span className="font-semibold" style={{ fontSize: "12px", color: "#00256C" }}>{m.name}</span>
                    <span style={{ fontSize: "11px", color: "#6B7585", whiteSpace: "nowrap" }}>{m.date_display}</span>
                  </div>
                  <div style={{ fontSize: "11px", color: "#6B7585" }}>{m.status_label}</div>
                  <p className="mt-1" style={{ fontSize: "11px", color: "#1A2233", lineHeight: 1.45 }}>{m.note}</p>
                </div>
              ))}
            </Block>
          )}

          {/* Open Tasks */}
          {open_tasks && open_tasks.length > 0 && (
            <Block title={`Open Tasks (${open_tasks.length})`}>
              {open_tasks.map((t, i) => (
                <div
                  key={i}
                  className="rounded-lg px-3 py-2"
                  style={{ borderLeft: `3px solid ${TASK_BORDER[t.status] ?? "#E3E8F1"}`, background: "#F4F6FB" }}
                >
                  <div className="flex items-start justify-between gap-2 mb-0.5">
                    <span style={{ fontSize: "12px", color: "#1A2233", lineHeight: 1.4 }}>{t.label}</span>
                    <span
                      className="shrink-0 font-bold"
                      style={{ fontSize: "10px", color: "#6B7585", whiteSpace: "nowrap" }}
                    >
                      {t.age_display}
                    </span>
                  </div>
                  <div style={{ fontSize: "11px", color: "#6B7585" }}>
                    {t.owner} · {t.due_display}
                  </div>
                  <div style={{ fontSize: "11px", color: "#6B7585", fontStyle: "italic" }}>{t.status_label}</div>
                </div>
              ))}
            </Block>
          )}
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-4">
          {/* Risks */}
          {risks && risks.length > 0 && (
            <Block title={`Risks (${risks.length})`}>
              {risks.map((r, i) => (
                <div
                  key={i}
                  className="rounded-lg px-3 py-2"
                  style={{ borderLeft: `3px solid ${RISK_BORDER[r.severity] ?? "#E3E8F1"}`, background: "#F4F6FB" }}
                >
                  <div className="font-semibold mb-0.5" style={{ fontSize: "12px", color: "#1A2233" }}>{r.label}</div>
                  <p style={{ fontSize: "11px", color: "#6B7585", lineHeight: 1.45 }}>{r.detail}</p>
                </div>
              ))}
            </Block>
          )}

          {/* In Discussion */}
          {discussion_points && discussion_points.length > 0 && (
            <Block title="In Discussion">
              {discussion_points.map((d, i) => (
                <div
                  key={i}
                  className="rounded-lg px-3 py-2"
                  style={{ borderLeft: "3px solid #5BC2E7", background: "#F4F6FB" }}
                >
                  <div className="font-semibold mb-0.5" style={{ fontSize: "12px", color: "#00256C" }}>{d.label}</div>
                  <p style={{ fontSize: "11px", color: "#6B7585", lineHeight: 1.45 }}>{d.detail}</p>
                </div>
              ))}
            </Block>
          )}
        </div>
      </div>
    </section>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div
      className="rounded-xl p-4"
      style={{ background: "#FFFFFF", boxShadow: "0 1px 2px rgba(0,37,108,0.06)" }}
    >
      <div
        className="font-bold uppercase mb-3"
        style={{ fontSize: "11px", letterSpacing: "0.06em", color: "#00256C" }}
      >
        {title}
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}
