"use client";

import { useState } from "react";
import { todayISO, addDays } from "@/lib/dates";

export interface SemesterDraft {
  name: string;
  startDate: string;
  endDate: string;
  minAttendance: number;
}

export default function Step1Semester({
  initial,
  onNext,
}: {
  initial: SemesterDraft;
  onNext: (draft: SemesterDraft) => void;
}) {
  const [name, setName] = useState(initial.name);
  const [startDate, setStartDate] = useState(initial.startDate);
  const [endDate, setEndDate] = useState(initial.endDate);
  const [minAttendance, setMinAttendance] = useState(initial.minAttendance);
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Give this semester a name.");
    if (!startDate || !endDate) return setError("Set a start and end date.");
    if (startDate >= endDate) return setError("End date must be after the start date.");
    if (minAttendance <= 0 || minAttendance > 100)
      return setError("Minimum attendance must be between 1 and 100.");
    setError("");
    onNext({ name: name.trim(), startDate, endDate, minAttendance });
  }

  return (
    <form onSubmit={handleSubmit} className="panel p-6 sm:p-8">
      <h2 className="text-lg font-semibold text-base-100">Create your semester</h2>
      <p className="mt-1 text-sm text-base-400">
        This defines the date range attendance will be tracked over.
      </p>

      <div className="mt-6 space-y-5">
        <div>
          <label className="label-text">Semester name</label>
          <input
            className="input-field"
            placeholder="e.g. Fall 2026"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Start date</label>
            <input
              type="date"
              className="input-field"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div>
            <label className="label-text">End date</label>
            <input
              type="date"
              className="input-field"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="label-text">Minimum overall attendance (%)</label>
          <input
            type="number"
            min={1}
            max={100}
            className="input-field max-w-[140px]"
            value={minAttendance}
            onChange={(e) => setMinAttendance(Number(e.target.value))}
          />
        </div>

        {error && <p className="text-sm text-status-critical">{error}</p>}
      </div>

      <div className="mt-8 flex justify-end">
        <button type="submit" className="btn-primary">
          Continue
        </button>
      </div>
    </form>
  );
}

export function defaultSemesterDraft(): SemesterDraft {
  return {
    name: "",
    startDate: todayISO(),
    endDate: addDays(todayISO(), 120),
    minAttendance: 75,
  };
}
