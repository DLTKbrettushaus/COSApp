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

export function TopSignals({
  signals,
  asOf,
  window: win,
}: {
  signals: SignalItem[];
  asOf: Date | null;
  window?: SignalWindow;
}) {
  const windowLabel = win ? `${win.start} – ${win.end}` : null;
  const refreshLabel = asOf
    ? new Date(asOf).toLocaleString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
      })
    : null;

  return (
    <section>
      <div className="flex items-baseline justify-between mb-5 gap-4">
        <h2 className="font-bold" style={{ fontSize: "22px", color: "#00256C" }}>
          Top signals{" "}
          <em className="italic font-normal" style={{ color: "#14B8B1" }}>
            this week
          </em>
        </h2>
        {(windowLabel ?? refreshLabel) && (
          <span className="shrink-0 text-xs font-semibold tracking-widest uppercase" style={{ color: "#6B7585" }}>
            {windowLabel ?? refreshLabel}
          </span>
        )}
      </div>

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
