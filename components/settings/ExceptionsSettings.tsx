"use client";

import { LectureException, Lecture, Subject } from "@/types";
import { formatDateLong, formatTime, compareDates } from "@/lib/dates";

const TYPE_LABEL: Record<LectureException["type"], string> = {
  cancelled: "Cancelled",
  moved: "Moved",
  extra: "Extra",
};

const TYPE_COLOR: Record<LectureException["type"], string> = {
  cancelled: "text-status-critical bg-status-critical/10",
  moved: "text-status-warning bg-status-warning/10",
  extra: "text-signal-bright bg-signal/10",
};

export default function ExceptionsSettings({
  exceptions,
  lectures,
  subjects,
  onRevert,
  onDeleteExtra,
}: {
  exceptions: LectureException[];
  lectures: Lecture[];
  subjects: Subject[];
  onRevert: (lectureId: string) => void;
  onDeleteExtra: (exceptionId: string) => void;
}) {
  function subjectName(id: string) {
    return subjects.find((s) => s.id === id)?.name ?? "Unknown";
  }

  const sorted = [...exceptions].sort(
    (a, b) => compareDates(b.date, a.date) || (a.startTime < b.startTime ? 1 : -1)
  );

  return (
    <section className="panel p-5 sm:p-6">
      <h2 className="text-sm font-medium text-base-400">Lecture exceptions</h2>
      <p className="mt-1 text-sm text-base-400">
        Every one-off cancellation, move, or extra lecture. The weekly timetable itself is never affected by these.
      </p>

      {sorted.length === 0 ? (
        <p className="mt-4 rounded-md border border-dashed border-base-700 px-4 py-6 text-center text-sm text-base-500">
          No exceptions yet. Manage these from the Calendar by clicking any day.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-base-800 rounded-md border border-base-700">
          {sorted.map((e) => {
            const linkedLecture = lectures.find((l) => l.exceptionId === e.id);
            return (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-base-100">{subjectName(e.subjectId)}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${TYPE_COLOR[e.type]}`}>
                      {TYPE_LABEL[e.type]}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-base-400">
                    {e.type === "moved" && e.originDate ? (
                      <>
                        {formatDateLong(e.originDate)} &rarr; {formatDateLong(e.date)}, {formatTime(e.startTime)}
                      </>
                    ) : (
                      <>
                        {formatDateLong(e.date)} &middot; {formatTime(e.startTime)} - {formatTime(e.endTime)}
                      </>
                    )}
                  </p>
                </div>
                {e.type === "extra" ? (
                  <button
                    type="button"
                    className="btn-ghost px-2 py-1 text-xs text-status-critical"
                    onClick={() => onDeleteExtra(e.id)}
                  >
                    Delete
                  </button>
                ) : (
                  linkedLecture && (
                    <button
                      type="button"
                      className="btn-ghost px-2 py-1 text-xs text-base-300"
                      onClick={() => onRevert(linkedLecture.id)}
                    >
                      Undo, restore original slot
                    </button>
                  )
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
