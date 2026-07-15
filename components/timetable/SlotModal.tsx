"use client";

import { useState } from "react";
import { Subject, TimetableSlot, Weekday } from "@/types";
import { WEEK_ORDER, WEEKDAY_LABELS } from "@/lib/dates";

export default function SlotModal({
  subjects,
  initial,
  defaultDay,
  onSave,
  onDelete,
  onClose,
}: {
  subjects: Subject[];
  initial?: TimetableSlot;
  defaultDay?: Weekday;
  onSave: (slot: Omit<TimetableSlot, "id">) => void;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const [day, setDay] = useState<Weekday>(initial?.day ?? defaultDay ?? 1);
  const [startTime, setStartTime] = useState(initial?.startTime ?? "09:00");
  const [endTime, setEndTime] = useState(initial?.endTime ?? "10:00");
  const [subjectId, setSubjectId] = useState(initial?.subjectId ?? subjects[0]?.id ?? "");
  const [error, setError] = useState("");

  function handleSave() {
    if (!subjectId) return setError("Choose a subject.");
    if (startTime >= endTime) return setError("End time must be after start time.");
    onSave({ day, startTime, endTime, subjectId });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="w-full max-w-sm rounded-t-lg border border-base-700 bg-base-900 p-5 sm:rounded-lg sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-base font-semibold text-base-100">
          {initial ? "Edit lecture" : "Add lecture"}
        </h3>

        <div className="mt-4 space-y-4">
          <div>
            <label className="label-text">Day</label>
            <select className="input-field" value={day} onChange={(e) => setDay(Number(e.target.value) as Weekday)}>
              {WEEK_ORDER.map((d) => (
                <option key={d} value={d}>
                  {WEEKDAY_LABELS[d]}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Start</label>
              <input type="time" className="input-field" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </div>
            <div>
              <label className="label-text">End</label>
              <input type="time" className="input-field" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label-text">Subject</label>
            <select className="input-field" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          {error && <p className="text-sm text-status-critical">{error}</p>}
        </div>

        <div className="mt-6 flex items-center justify-between gap-2">
          {initial && onDelete ? (
            <button type="button" onClick={onDelete} className="btn-danger">
              Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="button" onClick={handleSave} className="btn-primary">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
