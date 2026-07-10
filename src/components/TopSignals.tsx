import { SectionHead } from "./SectionHead";

interface SignalItem {
  priority: "high" | "med" | "low";
  headline: string;
  body: string;
  tag: string;
}

interface SignalWindow {
  start: string;
  end: string;
  days_found: number;
}

const PRIORITY_BORDER: Record<string, string> = {
  high: "#EF4444",
  med: "#F59E0B",
  low: "#14B8B1",
};

/** "2026-07-03" → "Jul 3" (parsed as UTC to avoid TZ off-by-one). */
function shortDay(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

export function TopSignals({
  signals,
  asOf,
  window: win,
}: {
  signals: SignalItem[];
  asOf: Date | null;
  window?: SignalWindow;
}) {
  let windowLabel: string | null = null;
  if (win) {
    const year = new Date(`${win.end}T00:00:00Z`).getUTCFullYear();
    windowLabel = `${shortDay(win.start)} – ${shortDay(win.end)}, ${year}`;
  }

  return (
    <section>
      <SectionHead title="Top signals" em="this week" asOf={asOf} subtitle={windowLabel} />

      <ol className="flex flex-col gap-3.5">
        {signals.map((signal, i) => (
          <li
            key={i}
            className="bg-white rounded-[10px] p-4"
            style={{
              borderTop: `3px solid ${PRIORITY_BORDER[signal.priority] ?? "#14B8B1"}`,
              boxShadow: "0 1px 2px rgba(0,37,108,0.06), 0 4px 12px rgba(0,37,108,0.04)",
            }}
          >
            <p className="font-semibold mb-1.5 leading-snug" style={{ fontSize: "14px", color: "#00256C" }}>
              {signal.headline}
            </p>
            <p className="leading-relaxed mb-2" style={{ fontSize: "13px", color: "#1A2233" }}>
              {signal.body}
            </p>
            <span
              className="inline-block font-bold"
              style={{
                fontSize: "9px",
                letterSpacing: "0.4px",
                textTransform: "uppercase",
                padding: "2px 7px",
                borderRadius: "8px",
                background: "rgba(91,194,231,0.18)",
                color: "#0369A1",
              }}
            >
              {signal.tag}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
