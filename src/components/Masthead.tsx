interface CosSignalsPayload {
  last_refreshed?: string;
  window?: { start: string; end: string; days_found: number };
  items?: SignalItem[];
  changes?: string[];
}

interface SignalItem {
  priority: "high" | "med" | "low";
  headline: string;
  body: string;
  tag: string;
}

export function Masthead({
  payload,
  asOf,
}: {
  payload: CosSignalsPayload | null;
  asOf: Date | null;
}) {
  const dateLabel = asOf
    ? new Date(asOf).toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <>
      {/* ── Masthead ──────────────────────────────────────── */}
      <div className="bg-navy py-12 pb-8">
        <div className="max-w-[1240px] mx-auto px-14">
          <div className="flex justify-between items-baseline text-[11px] tracking-[0.08em] uppercase text-white/50 font-semibold mb-5">
            <span>Bret Tushaus · Chief of Staff</span>
            {dateLabel && <span>{dateLabel}</span>}
          </div>
          <h1
            className="font-bold text-white"
            style={{ fontSize: "72px", lineHeight: "0.95", letterSpacing: "-0.03em" }}
          >
            Chief of{" "}
            <em className="italic font-normal" style={{ color: "#14B8B1" }}>
              Staff
            </em>
          </h1>
          <p className="italic text-white/60 mt-3.5" style={{ fontSize: "17px", maxWidth: "560px" }}>
            A consolidated view of the signals, asks, and stories worth your attention this week.
          </p>
        </div>
      </div>

      {/* ── What Changed strip ────────────────────────────── */}
      {payload?.changes && payload.changes.length > 0 && (
        <div
          className="py-3.5"
          style={{
            background: "linear-gradient(135deg, #00256C 0%, #001A4D 100%)",
            boxShadow: "0 4px 16px rgba(0,37,108,0.2)",
          }}
        >
          <div className="max-w-[1240px] mx-auto px-14 flex gap-8 items-baseline">
            <span
              className="font-bold shrink-0 pt-0.5"
              style={{ fontSize: "10px", letterSpacing: "0.16em", textTransform: "uppercase", color: "#14B8B1" }}
            >
              What changed
            </span>
            <ul
              className="list-none"
              style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "10px 20px" }}
            >
              {payload.changes.map((change, i) => (
                <li
                  key={i}
                  className="pl-3"
                  style={{
                    fontSize: "12px",
                    borderLeft: "2px solid rgba(91,194,231,0.4)",
                    color: "rgba(255,255,255,0.85)",
                  }}
                >
                  {change}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
