"use client";

import { Subject, TimetableSlot, Weekday } from "@/types";
import { WEEK_ORDER, WEEKDAY_LABELS, formatTime } from "@/lib/dates";

export default function TimetableGrid({
  slots,
  subjects,
  onAddForDay,
  onEditSlot,
}: {
  slots: TimetableSlot[];
  subjects: Subject[];
  onAddForDay: (day: Weekday) => void;
  onEditSlot: (slot: TimetableSlot) => void;
}) {
  function subjectName(id: string) {
    return subjects.find((s) => s.id === id)?.name ?? "Unknown";
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {WEEK_ORDER.map((day) => {
        const daySlots = slots
          .filter((s) => s.day === day)
          .sort((a, b) => (a.startTime < b.startTime ? -1 : 1));
        return (
          <div key={day} className="panel p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-base-100">{WEEKDAY_LABELS[day]}</h3>
              <button type="button" onClick={() => onAddForDay(day)} className="btn-ghost px-2 py-1 text-xs">
                + Add
              </button>
            </div>
            {daySlots.length === 0 ? (
              <p className="rounded-md border border-dashed border-base-700 px-3 py-6 text-center text-xs text-base-500">
                No lectures
              </p>
            ) : (
              <ul className="space-y-2">
                {daySlots.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => onEditSlot(s)}
                      className="w-full rounded-md border border-base-700 bg-base-850 px-3 py-2 text-left transition-colors hover:bg-base-800"
                    >
                      <p className="truncate text-sm font-medium text-base-100">
                        {subjectName(s.subjectId)}
                      </p>
                      <p className="font-mono text-xs text-base-400">
                        {formatTime(s.startTime)} - {formatTime(s.endTime)}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
