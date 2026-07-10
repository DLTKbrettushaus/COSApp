import { SectionHead } from "./SectionHead";
import { formatRefreshed } from "@/lib/db-helpers";

interface Source { name: string; url?: string }
interface TrendItem {
  category: string;
  title: string;
  summary: string;
  sources?: Source[];
  date?: string;
}
interface Payload {
  week_of?: string;
  items?: TrendItem[];
  through_line?: string;
}

export function AiPmPulse({ payload, asOf }: { payload: Payload; asOf: Date | null }) {
  return (
    <section>
      <SectionHead
        title="AI & PM"
        em="pulse"
        meta={payload.week_of ?? formatRefreshed(asOf)}
      />

      {/* Through-line callout */}
      {payload.through_line && (
        <div
          className="rounded-xl p-5 mb-6"
          style={{
            background: "linear-gradient(135deg, #00256C 0%, #001A4D 100%)",
            gridColumn: "span 2",
          }}
        >
          <div
            className="font-bold uppercase mb-2"
            style={{ fontSize: "10px", letterSpacing: "0.16em", color: "#14B8B1" }}
          >
            Through line this week
          </div>
          <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.9)", lineHeight: 1.6 }}>
            {payload.through_line}
          </p>
        </div>
      )}

      {/* Trend cards grid */}
      <div className="grid grid-cols-2 gap-4">
        {payload.items?.map((item, i) => (
          <article
            key={i}
            className="rounded-xl p-4"
            style={{ background: "#FFFFFF", boxShadow: "0 1px 2px rgba(0,37,108,0.06)", borderTop: "3px solid #14B8B1" }}
          >
            <div
              className="inline-block font-bold uppercase mb-2"
              style={{
                fontSize: "9px",
                letterSpacing: "0.1em",
                padding: "2px 7px",
                borderRadius: "8px",
                background: "rgba(20,184,177,0.14)",
                color: "#0F766E",
              }}
            >
              {item.category}
            </div>
            <h3 className="font-semibold mb-2 leading-snug" style={{ fontSize: "14px", color: "#00256C" }}>
              {item.title}
            </h3>
            <p className="mb-3" style={{ fontSize: "13px", color: "#1A2233", lineHeight: 1.55 }}>
              {item.summary}
            </p>
            {item.sources && item.sources.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-auto">
                {item.sources.map((s, j) => (
                  s.url ? (
                    <a
                      key={j}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block"
                      style={{ fontSize: "10px", color: "#0369A1", textDecoration: "underline" }}
                    >
                      {s.name}
                    </a>
                  ) : (
                    <span key={j} style={{ fontSize: "10px", color: "#6B7585" }}>{s.name}</span>
                  )
                ))}
                {item.date && <span style={{ fontSize: "10px", color: "#9AA3B0" }}>{item.date}</span>}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
