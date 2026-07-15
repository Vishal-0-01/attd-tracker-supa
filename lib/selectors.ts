import { AppData, Lecture } from "@/types";
import { addDays, compareDates, todayISO } from "@/lib/dates";

export function lecturesForDate(data: AppData, date: string): Lecture[] {
  return data.lectures
    .filter((l) => l.date === date)
    .sort((a, b) => (a.startTime < b.startTime ? -1 : 1));
}

export function subjectLectures(data: AppData, subjectId: string): Lecture[] {
  return data.lectures.filter((l) => l.subjectId === subjectId);
}

export function subjectName(data: AppData, subjectId: string): string {
  return data.subjects.find((s) => s.id === subjectId)?.name ?? "Unknown";
}

// Days strictly before today (and on/after semester start) that have at
// least one lecture still marked "pending".
export function getPendingDays(data: AppData): string[] {
  if (!data.semester) return [];
  const today = todayISO();
  const pendingDates = new Set<string>();
  for (const l of data.lectures) {
    if (l.status === "pending" && compareDates(l.date, today) < 0) {
      pendingDates.add(l.date);
    }
  }
  return Array.from(pendingDates).sort(compareDates);
}

export function countedLectures(lectures: Lecture[]): Lecture[] {
  return lectures.filter((l) => l.status === "present" || l.status === "absent");
}

export function nextNDates(fromDate: string, n: number): string[] {
  const dates: string[] = [];
  let cur = fromDate;
  for (let i = 0; i < n; i++) {
    dates.push(cur);
    cur = addDays(cur, 1);
  }
  return dates;
}
