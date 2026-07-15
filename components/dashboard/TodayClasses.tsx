"use client";

import { Lecture } from "@/types";
import { formatTime } from "@/lib/dates";
import LectureStatusControl from "@/components/LectureStatusControl";

export default function TodayClasses({
  lectures,
  subjectName,
  onCycle,
}: {
  lectures: Lecture[];
  subjectName: (id: string) => string;
  onCycle: (id: string) => void;
}) {
  return (
    <section className="panel p-5 sm:p-6">
      <h2 className="text-sm font-medium text-base-400">Today&apos;s classes</h2>

      {lectures.length === 0 ? (
        <p className="mt-4 rounded-md border border-dashed border-base-700 px-4 py-8 text-center text-sm text-base-500">
          No lectures scheduled today.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-base-800">
          {lectures.map((l) => (
            <li key={l.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-base-100">
                  {subjectName(l.subjectId)}
                  {l.extra && (
                    <span className="ml-2 rounded-full bg-signal/10 px-2 py-0.5 text-[10px] font-medium text-signal-bright">
                      Extra
                    </span>
                  )}
                  {l.moved && (
                    <span className="ml-2 rounded-full bg-status-warning/10 px-2 py-0.5 text-[10px] font-medium text-status-warning">
                      Moved
                    </span>
                  )}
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
    </section>
  );
}
