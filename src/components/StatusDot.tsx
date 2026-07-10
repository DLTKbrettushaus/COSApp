const COLOR: Record<string, string> = {
  green: "#10B981",
  amber: "#F59E0B",
  red: "#EF4444",
  yellow: "#F59E0B",
};

export function StatusDot({ status, size = 10 }: { status: string; size?: number }) {
  return (
    <span
      className="inline-block rounded-full shrink-0"
      style={{ width: size, height: size, background: COLOR[status] ?? "#9AA3B0" }}
    />
  );
}
