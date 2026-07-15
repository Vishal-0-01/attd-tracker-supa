"use client";

import { useState } from "react";

export interface SubjectDraft {
  tempId: string;
  name: string;
  minAttendance: number;
}

export default function Step2Subjects({
  initial,
  onBack,
  onNext,
}: {
  initial: SubjectDraft[];
  onBack: () => void;
  onNext: (subjects: SubjectDraft[]) => void;
}) {
  const [subjects, setSubjects] = useState<SubjectDraft[]>(initial);
  const [name, setName] = useState("");
  const [minAttendance, setMinAttendance] = useState(75);
  const [error, setError] = useState("");

  function addSubject() {
    if (!name.trim()) return setError("Enter a subject name.");
    setSubjects((prev) => [
      ...prev,
      { tempId: `tmp-${Date.now()}-${prev.length}`, name: name.trim(), minAttendance },
    ]);
    setName("");
    setMinAttendance(75);
    setError("");
  }

  function removeSubject(tempId: string) {
    setSubjects((prev) => prev.filter((s) => s.tempId !== tempId));
  }

  function handleContinue() {
    if (subjects.length === 0) return setError("Add at least one subject.");
    onNext(subjects);
  }

  return (
    <div className="panel p-6 sm:p-8">
      <h2 className="text-lg font-semibold text-base-100">Add your subjects</h2>
      <p className="mt-1 text-sm text-base-400">
        Add every subject you want to track attendance for.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="label-text">Subject name</label>
          <input
            className="input-field"
            placeholder="e.g. Data Structures"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSubject())}
          />
        </div>
        <div className="w-full sm:w-40">
          <label className="label-text">Min. attendance (%)</label>
          <input
            type="number"
            min={1}
            max={100}
            className="input-field"
            value={minAttendance}
            onChange={(e) => setMinAttendance(Number(e.target.value))}
          />
        </div>
        <button type="button" onClick={addSubject} className="btn-secondary shrink-0">
          Add subject
        </button>
      </div>

      {error && <p className="mt-3 text-sm text-status-critical">{error}</p>}

      <ul className="mt-6 divide-y divide-base-700 rounded-md border border-base-700">
        {subjects.length === 0 && (
          <li className="px-4 py-6 text-center text-sm text-base-400">
            No subjects added yet.
          </li>
        )}
        {subjects.map((s) => (
          <li key={s.tempId} className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-sm font-medium text-base-100">{s.name}</p>
              <p className="text-xs text-base-400">Min. {s.minAttendance}%</p>
            </div>
            <button
              type="button"
              onClick={() => removeSubject(s.tempId)}
              className="btn-ghost text-status-critical"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex justify-between">
        <button type="button" onClick={onBack} className="btn-secondary">
          Back
        </button>
        <button type="button" onClick={handleContinue} className="btn-primary">
          Continue
        </button>
      </div>
    </div>
  );
}
