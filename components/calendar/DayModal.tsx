"use client";

import { useState } from "react";
import { Lecture, Subject } from "@/types";
import { formatDateLong, formatTime } from "@/lib/dates";
import LectureStatusControl from "@/components/LectureStatusControl";

export default function DayModal({
  date,
  lectures,
  subjects,
  subjectName,
  onCycle,
  onCancelOccurrence,
  onMoveOccurrence,
  onRevertOccurrence,
  onAddExtra,
  onClose,
}: {
  date: string;
  lectures: Lecture[];
  subjects: Subject[];
  subjectName: (id: string) => string;
  onCycle: (id: string) => void;
  onCancelOccurrence: (id: string) => void;
  onMoveOccurrence: (id: string, newDate: string, start: string, end: string) => void;
  onRevertOccurrence: (id: string) => void;
  onAddExtra: (date: string, start: string, end: string, subjectId: string) => void;
  onClose: () => void;
}) {
  const [moving, setMoving] = useState<string | null>(null);
  const [moveDate, setMoveDate] = useState(date);
  const [moveStart, setMoveStart] = useState("09:00");
  const [moveEnd, setMoveEnd] = useState("10:00");

  const [addingExtra, setAddingExtra] = useState(false);
  const [extraSubject, setExtraSubject] = useState(subjects[0]?.id ?? "");
  const [extraStart, setExtraStart] = useState("09:00");
  const [extraEnd, setExtraEnd] = useState("10:00");

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-lg border border-base-700 bg-base-900 p-5 sm:rounded-lg sm:p-6"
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
          <ul className="mt-4 space-y-3">
            {lectures.map((l) => (
              <li key={l.id} className="rounded-md border border-base-700 bg-base-850 p-3">
                <div className="flex items-center justify-between gap-3">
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
                      {l.moved && l.originalDate && (
                        <span> &middot; was {formatDateLong(l.originalDate)}</span>
                      )}
                    </p>
                  </div>
                  <LectureStatusControl lecture={l} onCycle={onCycle} />
                </div>

                <div className="mt-2 flex flex-wrap gap-2">
                  {l.slotId && !l.moved && !l.cancelled && (
                    <>
                      <button
                        type="button"
                        onClick={() => onCancelOccurrence(l.id)}
                        className="btn-ghost px-2 py-1 text-xs text-status-critical"
                      >
                        Cancel this lecture
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMoving(l.id);
                          setMoveDate(l.date);
                          setMoveStart(l.startTime);
                          setMoveEnd(l.endTime);
                        }}
                        className="btn-ghost px-2 py-1 text-xs text-status-warning"
                      >
                        Move this lecture
                      </button>
                    </>
                  )}
                  {(l.moved || (l.cancelled && l.exceptionId)) && (
                    <button
                      type="button"
                      onClick={() => onRevertOccurrence(l.id)}
                      className="btn-ghost px-2 py-1 text-xs text-base-300"
                    >
                      Undo, restore original slot
                    </button>
                  )}
                </div>

                {moving === l.id && (
                  <div className="mt-3 space-y-2 rounded-md border border-base-700 bg-base-900 p-3">
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="label-text">New date</label>
                        <input
                          type="date"
                          className="input-field"
                          value={moveDate}
                          onChange={(e) => setMoveDate(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="label-text">Start</label>
                        <input
                          type="time"
                          className="input-field"
                          value={moveStart}
                          onChange={(e) => setMoveStart(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="label-text">End</label>
                        <input
                          type="time"
                          className="input-field"
                          value={moveEnd}
                          onChange={(e) => setMoveEnd(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setMoving(null)} className="btn-secondary px-3 py-1.5 text-xs">
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onMoveOccurrence(l.id, moveDate, moveStart, moveEnd);
                          setMoving(null);
                        }}
                        className="btn-primary px-3 py-1.5 text-xs"
                      >
                        Confirm move
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 border-t border-base-700 pt-4">
          {!addingExtra ? (
            <button type="button" onClick={() => setAddingExtra(true)} className="btn-secondary w-full">
              + Add extra lecture on this day
            </button>
          ) : (
            <div className="space-y-2 rounded-md border border-base-700 bg-base-850 p-3">
              <div>
                <label className="label-text">Subject</label>
                <select className="input-field" value={extraSubject} onChange={(e) => setExtraSubject(e.target.value)}>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label-text">Start</label>
                  <input type="time" className="input-field" value={extraStart} onChange={(e) => setExtraStart(e.target.value)} />
                </div>
                <div>
                  <label className="label-text">End</label>
                  <input type="time" className="input-field" value={extraEnd} onChange={(e) => setExtraEnd(e.target.value)} />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setAddingExtra(false)} className="btn-secondary px-3 py-1.5 text-xs">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!extraSubject) return;
                    onAddExtra(date, extraStart, extraEnd, extraSubject);
                    setAddingExtra(false);
                  }}
                  className="btn-primary px-3 py-1.5 text-xs"
                >
                  Add lecture
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
