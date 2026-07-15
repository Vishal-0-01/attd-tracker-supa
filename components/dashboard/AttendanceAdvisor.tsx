import { AdvisorResult, AttendanceStats } from "@/types";
import { computeAdvisor } from "@/lib/calculations";

export default function AttendanceAdvisor({
  stats,
  minAttendance,
  compact = false,
}: {
  stats: AttendanceStats;
  minAttendance: number;
  compact?: boolean;
}) {
  const advisor: AdvisorResult = computeAdvisor(stats, minAttendance);

  const items = [
    {
      label: "Can still miss",
      value:
        advisor.canMiss === Infinity
          ? "\u221E"
          : `${advisor.canMiss}`,
      sub: "classes and stay safe",
    },
    {
      label: "Must attend",
      value:
        advisor.needToAttend === Infinity
          ? "\u221E"
          : advisor.needToAttend === 0
          ? "0"
          : `${advisor.needToAttend}`,
      sub: "in a row to reach minimum",
    },
    {
      label: "If you attend next",
      value: `${advisor.ifAttendNext.toFixed(1)}%`,
      sub: "updated percentage",
    },
    {
      label: "If you miss next",
      value: `${advisor.ifMissNext.toFixed(1)}%`,
      sub: "updated percentage",
    },
  ];

  return (
    <div
      className={`grid grid-cols-2 gap-3 ${
        compact ? "" : "sm:grid-cols-4"
      }`}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-md border border-base-700 bg-base-850 px-3 py-2.5"
        >
          <p className="font-mono text-lg font-semibold text-base-100">
            {item.value}
          </p>
          <p className="text-xs font-medium text-base-300">{item.label}</p>
          <p className="text-[11px] text-base-500">{item.sub}</p>
        </div>
      ))}
    </div>
  );
}
