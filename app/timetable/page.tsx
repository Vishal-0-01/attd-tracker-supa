"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppData } from "@/lib/dataStore";
import { TimetableSlot, Weekday } from "@/types";
import TimetableGrid from "@/components/timetable/TimetableGrid";
import SlotModal from "@/components/timetable/SlotModal";

export default function TimetablePage() {
  const { data, ready, addTimetableSlot, updateTimetableSlot, deleteTimetableSlot } = useAppData();
  const router = useRouter();
  const [modal, setModal] = useState<{ slot?: TimetableSlot; day?: Weekday } | null>(null);

  useEffect(() => {
    if (ready && !data.setupComplete) router.replace("/setup");
  }, [ready, data.setupComplete, router]);

  if (!ready || !data.setupComplete) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-base-100">Timetable</h1>
          <p className="text-sm text-base-400">
            Your recurring weekly schedule. One-off changes belong in Calendar, not here.
          </p>
        </div>
        <button type="button" onClick={() => setModal({})} className="btn-primary">
          + Add lecture
        </button>
      </div>

      {data.subjects.length === 0 ? (
        <p className="panel px-4 py-8 text-center text-sm text-base-400">
          Add subjects in Settings before building your timetable.
        </p>
      ) : (
        <TimetableGrid
          slots={data.timetable}
          subjects={data.subjects}
          onAddForDay={(day) => setModal({ day })}
          onEditSlot={(slot) => setModal({ slot })}
        />
      )}

      {modal && (
        <SlotModal
          subjects={data.subjects}
          initial={modal.slot}
          defaultDay={modal.day}
          onClose={() => setModal(null)}
          onSave={(slot) => {
            if (modal.slot) updateTimetableSlot(modal.slot.id, slot);
            else addTimetableSlot(slot);
            setModal(null);
          }}
          onDelete={
            modal.slot
              ? () => {
                  deleteTimetableSlot(modal.slot!.id);
                  setModal(null);
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
