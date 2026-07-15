"use client";

import { Lecture } from "@/types";
import { daysInMonth, monthLabel, toISODate, todayISO } from "@/lib/dates";

type DayColor = "present" | "absent" | "cancelled" | "pending" | null;

function dayColor(lectures: Lecture[]): DayColor {
  if (lectures.length === 0) return null;
  if (lectures.some((l) => l.status === "pending")) return "pending";
  if (lectures.every((l) => l.status === "cancelled")) return "cancelled";
  if (lectures.some((l) => l.status === "absent")) return "absent";
  return "present";
}

const DOT_COLOR: Record<Exclude<DayColor, null>, string> = {
  present: "bg-status-safe",
  absent: "bg-status-critical",
  cancelled: "bg-status-cancelled",
  pending: "bg-status-pending",
};

const WEEKDAY_HEADERS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function MonthCalendar({
  year,
  month,
  lecturesByDate,
  onPrevMonth,
  onNextMonth,
  onSelectDate,
}: {
  year: number;
  month: number; // 0-indexed
  lecturesByDate: (date: string) => Lecture[];
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDate: (date: string) => void;
}) {
  const totalDays = daysInMonth(year, month);
  const firstOfMonth = new Date(year, month, 1);
  // Convert JS Sunday-first getDay() to Monday-first offset
  const jsDay = firstOfMonth.getDay();
  const leadingBlanks = jsDay === 0 ? 6 : jsDay - 1;

  const cells: (number | null)[] = [
    ...Array(leadingBlanks).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const today = todayISO();

  return (
    <div className="panel p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <button type="button" onClick={onPrevMonth} className="btn-ghost px-3 py-1.5">
          &larr;
        </button>
        <h2 className="text-sm font-semibold text-base-100">{monthLabel(year, month)}</h2>
        <button type="button" onClick={onNextMonth} className="btn-ghost px-3 py-1.5">
          &rarr;
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center">
        {WEEKDAY_HEADERS.map((d) => (
          <div key={d} className="pb-1 text-[11px] font-medium uppercase tracking-wide text-base-500">
            {d}
          </div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`b-${i}`} />;
          const date = toISODate(new Date(year, month, day));
          const lectures = lecturesByDate(date);
          const color = dayColor(lectures);
          const isToday = date === today;
          return (
            <button
              key={date}
              type="button"
              onClick={() => onSelectDate(date)}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-md border text-sm transition-colors hover:bg-base-800 ${
                isToday ? "border-signal text-base-100" : "border-base-700 text-base-300"
              }`}
            >
              {day}
              {color && (
                <span className={`absolute bottom-1.5 h-1.5 w-1.5 rounded-full ${DOT_COLOR[color]}`} />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-xs text-base-400">
        <Legend color="bg-status-safe" label="Present" />
        <Legend color="bg-status-critical" label="Absent" />
        <Legend color="bg-status-cancelled" label="Cancelled" />
        <Legend color="bg-status-pending" label="Pending" />
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-1.5 w-1.5 rounded-full ${color}`} />
      {label}
    </span>
  );
}
