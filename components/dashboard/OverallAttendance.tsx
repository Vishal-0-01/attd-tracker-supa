import { AttendanceStats } from "@/types";
import StatusBadge from "@/components/StatusBadge";
import ProgressBar from "@/components/ProgressBar";
import AttendanceAdvisor from "./AttendanceAdvisor";

export default function OverallAttendance({
  stats,
  minAttendance,
}: {
  stats: AttendanceStats;
  minAttendance: number;
}) {
  return (
    <section className="panel p-5 sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-sm font-medium text-base-400">Overall attendance</h2>
          <p className="mt-1 font-mono text-4xl font-bold text-base-100">
            {stats.percentage.toFixed(1)}%
          </p>
        </div>
        <StatusBadge status={stats.status} />
      </div>

      <div className="mt-4">
        <ProgressBar percentage={stats.percentage} status={stats.status} minAttendance={minAttendance} />
        <div className="mt-2 flex justify-between text-xs text-base-400">
          <span>
            <span className="font-mono text-base-200">{stats.attended}</span> attended of{" "}
            <span className="font-mono text-base-200">{stats.total}</span> classes
          </span>
          <span>Minimum required: {minAttendance}%</span>
        </div>
      </div>

      <div className="mt-5">
        <AttendanceAdvisor stats={stats} minAttendance={minAttendance} />
      </div>
    </section>
  );
}
