import { AttendanceStats } from "@/types";

const CONFIG: Record<
  AttendanceStats["status"],
  { label: string; dot: string; text: string; bg: string }
> = {
  safe: {
    label: "Safe",
    dot: "bg-status-safe",
    text: "text-status-safe",
    bg: "bg-status-safe/10",
  },
  warning: {
    label: "Warning",
    dot: "bg-status-warning",
    text: "text-status-warning",
    bg: "bg-status-warning/10",
  },
  critical: {
    label: "Critical",
    dot: "bg-status-critical",
    text: "text-status-critical",
    bg: "bg-status-critical/10",
  },
};

export default function StatusBadge({
  status,
}: {
  status: AttendanceStats["status"];
}) {
  const cfg = CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${cfg.bg} ${cfg.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
