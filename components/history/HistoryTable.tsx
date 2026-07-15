"use client";

import { useMemo, useState } from "react";
import { Lecture, Subject } from "@/types";
import { formatDateLong, formatTime, compareDates } from "@/lib/dates";
import LectureStatusControl from "@/components/LectureStatusControl";

export default function HistoryTable({
  lectures,
  subjects,
  onCycle,
}: {
  lectures: Lecture[];
  subjects: Subject[];
  onCycle: (id: string) => void;
}) {
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  function subjectName(id: string) {
    return subjects.find((s) => s.id === id)?.name ?? "Unknown";
  }

  const filtered = useMemo(() => {
    return lectures
      .filter((l) => subjectFilter === "all" || l.subjectId === subjectFilter)
      .filter((l) => statusFilter === "all" || l.status === statusFilter)
      .sort((a, b) => compareDates(b.date, a.date) || (a.startTime < b.startTime ? 1 : -1));
  }, [lectures, subjectFilter, statusFilter]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <select className="input-field w-auto" value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
          <option value="all">All subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select className="input-field w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="present">Present</option>
          <option value="absent">Absent</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="panel px-4 py-8 text-center text-sm text-base-400">No lectures match these filters.</p>
      ) : (
        <ul className="panel divide-y divide-base-800">
          {filtered.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-base-100">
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
                  {formatDateLong(l.date)} &middot; {formatTime(l.startTime)} - {formatTime(l.endTime)}
                  {l.moved && l.originalDate && <span> &middot; originally {formatDateLong(l.originalDate)}</span>}
                </p>
              </div>
              <LectureStatusControl lecture={l} onCycle={onCycle} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
