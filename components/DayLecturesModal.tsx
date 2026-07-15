"use client";

import { Lecture } from "@/types";
import { formatDateLong, formatTime } from "@/lib/dates";
import LectureStatusControl from "@/components/LectureStatusControl";

export default function DayLecturesModal({
  date,
  lectures,
  subjectName,
  onCycle,
  onClose,
}: {
  date: string;
  lectures: Lecture[];
  subjectName: (id: string) => string;
  onCycle: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-lg border border-base-700 bg-base-900 p-5 sm:rounded-lg sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-base-100">{formatDateLong(date)}</h3>
          <button type="button" onClick={onClose} className="btn-ghost px-2 py-1">
            Close
          </button>
        </div>

        {lectures.length === 0 ? (
          <p className="mt-6 text-center text-sm text-base-500">No lectures on this day.</p>
        ) : (
          <ul className="mt-4 divide-y divide-base-800">
            {lectures.map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-base-100">
                    {subjectName(l.subjectId)}
                  </p>
                  <p className="font-mono text-xs text-base-400">
                    {formatTime(l.startTime)} - {formatTime(l.endTime)}
                  </p>
                </div>
                <LectureStatusControl lecture={l} onCycle={onCycle} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
