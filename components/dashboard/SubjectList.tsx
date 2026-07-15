"use client";

import { useState } from "react";
import { Subject } from "@/types";
import { computeStats } from "@/lib/calculations";
import StatusBadge from "@/components/StatusBadge";
import ProgressBar from "@/components/ProgressBar";
import AttendanceAdvisor from "./AttendanceAdvisor";
import { subjectLectures } from "@/lib/selectors";
import { useAppData } from "@/lib/dataStore";

export default function SubjectList({ subjects }: { subjects: Subject[] }) {
  const { data } = useAppData();
  const [expanded, setExpanded] = useState<string | null>(null);

  if (subjects.length === 0) {
    return (
      <section className="panel p-5 sm:p-6">
        <h2 className="text-sm font-medium text-base-400">Subject attendance</h2>
        <p className="mt-4 text-sm text-base-500">No subjects yet. Add some in Settings.</p>
      </section>
    );
  }

  return (
    <section className="panel p-5 sm:p-6">
      <h2 className="text-sm font-medium text-base-400">Subject attendance</h2>
      <div className="mt-4 space-y-3">
        {subjects.map((subject) => {
          const lectures = subjectLectures(data, subject.id);
          const stats = computeStats(lectures, subject.minAttendance);
          const isOpen = expanded === subject.id;
          return (
            <div key={subject.id} className="rounded-md border border-base-700 bg-base-850">
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? null : subject.id)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium text-base-100">{subject.name}</p>
                    <StatusBadge status={stats.status} />
                  </div>
                  <p className="mt-1 font-mono text-xs text-base-400">
                    {stats.attended}/{stats.total} classes &middot; min {subject.minAttendance}%
                  </p>
                  <div className="mt-2 max-w-xs">
                    <ProgressBar
                      percentage={stats.percentage}
                      status={stats.status}
                      minAttendance={subject.minAttendance}
                    />
                  </div>
                </div>
                <p className="font-mono text-xl font-semibold text-base-100">
                  {stats.percentage.toFixed(1)}%
                </p>
              </button>
              {isOpen && (
                <div className="border-t border-base-700 px-4 py-4">
                  <AttendanceAdvisor stats={stats} minAttendance={subject.minAttendance} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
