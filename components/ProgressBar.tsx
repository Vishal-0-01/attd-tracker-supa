import { AttendanceStats } from "@/types";

const BAR_COLOR: Record<AttendanceStats["status"], string> = {
  safe: "bg-status-safe",
  warning: "bg-status-warning",
  critical: "bg-status-critical",
};

export default function ProgressBar({
  percentage,
  status,
  minAttendance,
}: {
  percentage: number;
  status: AttendanceStats["status"];
  minAttendance?: number;
}) {
  const clamped = Math.max(0, Math.min(100, percentage));
  return (
    <div className="relative h-2 w-full overflow-hidden rounded-full bg-base-800">
      <div
        className={`h-full rounded-full transition-all ${BAR_COLOR[status]}`}
        style={{ width: `${clamped}%` }}
      />
      {typeof minAttendance === "number" && (
        <div
          className="absolute top-0 h-full w-px bg-base-100/40"
          style={{ left: `${Math.max(0, Math.min(100, minAttendance))}%` }}
          title={`Minimum: ${minAttendance}%`}
        />
      )}
    </div>
  );
}
