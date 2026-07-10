import { formatLastRefreshed } from "@/lib/db-helpers";

export function SectionHead({
  title,
  em,
  asOf,
  subtitle,
}: {
  title: string;
  em: string;
  /** Feed timestamp — rendered as "Last Refreshed DD/MM/YYYY" in the top-right. */
  asOf?: Date | string | null;
  /** Optional context line (e.g. quarter/week/period) shown below the title. */
  subtitle?: string | null;
}) {
  const refreshed = formatLastRefreshed(asOf);

  return (
    <div className="pb-3.5 mb-4" style={{ borderBottom: "1px solid #E3E8F1" }}>
      <div className="flex items-baseline justify-between gap-3">
        <h2
          className="font-bold leading-snug"
          style={{ fontSize: "21px", color: "#00256C", letterSpacing: "-0.01em" }}
        >
          {title}{" "}
          <em className="italic font-normal" style={{ color: "#14B8B1" }}>
            {em}
          </em>
        </h2>
        {refreshed && (
          <span
            className="shrink-0 font-bold tracking-widest uppercase"
            style={{ fontSize: "10px", color: "#14B8B1" }}
          >
            {refreshed}
          </span>
        )}
      </div>
      {subtitle && (
        <p className="mt-1" style={{ fontSize: "13px", color: "#6B7585" }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
