"use client";

import { useState } from "react";
import { Weekday } from "@/types";
import { WEEK_ORDER, WEEKDAY_LABELS, formatTime } from "@/lib/dates";
import { SubjectDraft } from "./Step2Subjects";

export interface TimetableDraft {
  tempId: string;
  day: Weekday;
  startTime: string;
  endTime: string;
  subjectTempId: string;
}

export default function Step3Timetable({
  subjects,
  initial,
  onBack,
  onFinish,
}: {
  subjects: SubjectDraft[];
  initial: TimetableDraft[];
  onBack: () => void;
  onFinish: (slots: TimetableDraft[]) => void;
}) {
  const [slots, setSlots] = useState<TimetableDraft[]>(initial);
  const [day, setDay] = useState<Weekday>(1);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [subjectTempId, setSubjectTempId] = useState(subjects[0]?.tempId ?? "");
  const [error, setError] = useState("");

  function addSlot() {
    if (!subjectTempId) return setError("Add a subject first.");
    if (startTime >= endTime) return setError("End time must be after start time.");
    setSlots((prev) => [
      ...prev,
      { tempId: `slot-${Date.now()}-${prev.length}`, day, startTime, endTime, subjectTempId },
    ]);
    setError("");
  }

  function removeSlot(tempId: string) {
    setSlots((prev) => prev.filter((s) => s.tempId !== tempId));
  }

  function subjectName(tempId: string) {
    return subjects.find((s) => s.tempId === tempId)?.name ?? "Unknown";
  }

  return (
    <div className="panel p-6 sm:p-8">
      <h2 className="text-lg font-semibold text-base-100">Build your weekly timetable</h2>
      <p className="mt-1 text-sm text-base-400">
        Add every recurring lecture. You can add several lectures for the same subject on the same day.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5 sm:items-end">
        <div>
          <label className="label-text">Day</label>
          <select
            className="input-field"
            value={day}
            onChange={(e) => setDay(Number(e.target.value) as Weekday)}
          >
            {WEEK_ORDER.map((d) => (
              <option key={d} value={d}>
                {WEEKDAY_LABELS[d]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-text">Start</label>
          <input
            type="time"
            className="input-field"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
        </div>
        <div>
          <label className="label-text">End</label>
          <input
            type="time"
            className="input-field"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label className="label-text">Subject</label>
          <select
            className="input-field"
            value={subjectTempId}
            onChange={(e) => setSubjectTempId(e.target.value)}
          >
            {subjects.map((s) => (
              <option key={s.tempId} value={s.tempId}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <button type="button" onClick={addSlot} className="btn-secondary">
          Add lecture
        </button>
      </div>

      {error && <p className="mt-3 text-sm text-status-critical">{error}</p>}

      <div className="mt-6 space-y-4">
        {WEEK_ORDER.map((d) => {
          const daySlots = slots
            .filter((s) => s.day === d)
            .sort((a, b) => (a.startTime < b.startTime ? -1 : 1));
          if (daySlots.length === 0) return null;
          return (
            <div key={d}>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-base-400">
                {WEEKDAY_LABELS[d]}
              </p>
              <ul className="divide-y divide-base-700 rounded-md border border-base-700">
                {daySlots.map((s) => (
                  <li key={s.tempId} className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-base-100">{subjectName(s.subjectTempId)}</p>
                      <p className="font-mono text-xs text-base-400">
                        {formatTime(s.startTime)} - {formatTime(s.endTime)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSlot(s.tempId)}
                      className="btn-ghost text-status-critical"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
        {slots.length === 0 && (
          <p className="rounded-md border border-base-700 px-4 py-6 text-center text-sm text-base-400">
            No lectures added yet.
          </p>
        )}
      </div>

      <div className="mt-8 flex justify-between">
        <button type="button" onClick={onBack} className="btn-secondary">
          Back
        </button>
        <button type="button" onClick={() => onFinish(slots)} className="btn-primary">
          Finish setup
        </button>
      </div>
    </div>
  );
}
