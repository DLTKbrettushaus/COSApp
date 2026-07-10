export function SectionHead({
  title,
  em,
  meta,
  fresh = true,
}: {
  title: string;
  em: string;
  meta?: string | null;
  fresh?: boolean;
}) {
  return (
    <div
      className="flex items-baseline justify-between pb-3.5 mb-4 gap-3"
      style={{ borderBottom: "1px solid #E3E8F1" }}
    >
      <h2
        className="font-bold leading-snug"
        style={{ fontSize: "21px", color: "#00256C", letterSpacing: "-0.01em" }}
      >
        {title}{" "}
        <em className="italic font-normal" style={{ color: "#14B8B1" }}>
          {em}
        </em>
      </h2>
      {meta && (
        <span
          className="shrink-0 font-bold tracking-widest uppercase"
          style={{ fontSize: "10px", color: fresh ? "#14B8B1" : "#EF4444" }}
        >
          {meta}
        </span>
      )}
    </div>
  );
}
