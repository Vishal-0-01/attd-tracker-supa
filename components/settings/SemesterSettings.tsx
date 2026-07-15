"use client";

import { useState } from "react";
import { Semester } from "@/types";

export default function SemesterSettings({
  semester,
  onSave,
}: {
  semester: Semester;
  onSave: (patch: Partial<Semester>) => void;
}) {
  const [name, setName] = useState(semester.name);
  const [startDate, setStartDate] = useState(semester.startDate);
  const [endDate, setEndDate] = useState(semester.endDate);
  const [minAttendance, setMinAttendance] = useState(semester.minAttendance);
  const [saved, setSaved] = useState(false);

  return (
    <section className="panel p-5 sm:p-6">
      <h2 className="text-sm font-medium text-base-400">Semester</h2>

      <div className="mt-4 space-y-4">
        <div>
          <label className="label-text">Name</label>
          <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Start date</label>
            <input type="date" className="input-field" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div>
            <label className="label-text">End date</label>
            <input type="date" className="input-field" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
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
      </div>

      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            onSave({ name: name.trim() || semester.name, startDate, endDate, minAttendance });
            setSaved(true);
            setTimeout(() => setSaved(false), 1500);
          }}
        >
          Save changes
        </button>
        {saved && <span className="text-sm text-status-safe">Saved</span>}
      </div>
    </section>
  );
}
