import { AdvisorResult, AttendanceStats, Lecture } from "@/types";

// Only "present" and "absent" lectures count toward attendance math.
// "cancelled" and "pending" lectures are excluded entirely.
export function computeStats(
  lectures: Lecture[],
  minAttendance: number
): AttendanceStats {
  const counted = lectures.filter(
    (l) => l.status === "present" || l.status === "absent"
  );
  const attended = counted.filter((l) => l.status === "present").length;
  const total = counted.length;
  const percentage = total === 0 ? 100 : (attended / total) * 100;

  let status: AttendanceStats["status"] = "safe";
  if (percentage < minAttendance) {
    status = "critical";
  } else if (percentage < minAttendance + 5) {
    status = "warning";
  }

  return { attended, total, percentage, status };
}

export function computeAdvisor(
  stats: AttendanceStats,
  minAttendance: number
): AdvisorResult {
  const { attended, total } = stats;
  const minFrac = minAttendance / 100;

  // How many more classes can be missed and still stay at/above minimum.
  let canMiss = 0;
  if (minFrac > 0 && minFrac < 1) {
    if (attended / Math.max(total, 1) >= minFrac || total === 0) {
      canMiss = Math.max(0, Math.floor(attended / minFrac - total));
    }
  } else if (minFrac <= 0) {
    canMiss = Infinity as unknown as number;
  }

  // How many consecutive classes (attend every one) needed to reach minimum.
  let needToAttend = 0;
  if (minFrac >= 1) {
    // Can never truly reach 100% if any class has been missed already.
    const missed = total - attended;
    needToAttend = missed > 0 ? Infinity as unknown as number : 0;
  } else if (attended / Math.max(total, 1) < minFrac || total === 0) {
    const numerator = minFrac * total - attended;
    const denominator = 1 - minFrac;
    needToAttend = Math.max(0, Math.ceil(numerator / denominator));
  }

  const ifAttendNext = ((attended + 1) / (total + 1)) * 100;
  const ifMissNext = (attended / (total + 1)) * 100;

  return { canMiss, needToAttend, ifAttendNext, ifMissNext };
}
