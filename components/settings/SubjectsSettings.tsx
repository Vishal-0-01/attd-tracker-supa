"use client";

import { useState } from "react";
import { Subject } from "@/types";

export default function SubjectsSettings({
  subjects,
  onAdd,
  onUpdate,
  onDelete,
}: {
  subjects: Subject[];
  onAdd: (name: string, minAttendance: number) => void;
  onUpdate: (id: string, patch: Partial<Subject>) => void;
  onDelete: (id: string) => void;
}) {
  const [name, setName] = useState("");
  const [minAttendance, setMinAttendance] = useState(75);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editMin, setEditMin] = useState(75);

  function startEdit(s: Subject) {
    setEditingId(s.id);
    setEditName(s.name);
    setEditMin(s.minAttendance);
  }

  return (
    <section className="panel p-5 sm:p-6">
      <h2 className="text-sm font-medium text-base-400">Subjects</h2>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="label-text">Subject name</label>
          <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Algorithms" />
        </div>
        <div className="w-full sm:w-36">
          <label className="label-text">Min. %</label>
          <input
            type="number"
            min={1}
            max={100}
            className="input-field"
            value={minAttendance}
            onChange={(e) => setMinAttendance(Number(e.target.value))}
          />
        </div>
        <button
          type="button"
          className="btn-secondary shrink-0"
          onClick={() => {
            if (!name.trim()) return;
            onAdd(name.trim(), minAttendance);
            setName("");
            setMinAttendance(75);
          }}
        >
          Add subject
        </button>
      </div>

      <ul className="mt-5 divide-y divide-base-800 rounded-md border border-base-700">
        {subjects.length === 0 && (
          <li className="px-4 py-6 text-center text-sm text-base-500">No subjects yet.</li>
        )}
        {subjects.map((s) => (
          <li key={s.id} className="px-4 py-3">
            {editingId === s.id ? (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input className="input-field flex-1" value={editName} onChange={(e) => setEditName(e.target.value)} />
                <input
                  type="number"
                  min={1}
                  max={100}
                  className="input-field w-full sm:w-28"
                  value={editMin}
                  onChange={(e) => setEditMin(Number(e.target.value))}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="btn-primary px-3 py-1.5 text-xs"
                    onClick={() => {
                      onUpdate(s.id, { name: editName.trim() || s.name, minAttendance: editMin });
                      setEditingId(null);
                    }}
                  >
                    Save
                  </button>
                  <button type="button" className="btn-secondary px-3 py-1.5 text-xs" onClick={() => setEditingId(null)}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-base-100">{s.name}</p>
                  <p className="text-xs text-base-400">Min. {s.minAttendance}%</p>
                </div>
                <div className="flex gap-1">
                  <button type="button" className="btn-ghost px-2 py-1 text-xs" onClick={() => startEdit(s)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-ghost px-2 py-1 text-xs text-status-critical"
                    onClick={() => onDelete(s.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
