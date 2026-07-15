"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppData } from "@/lib/dataStore";
import { fromISODate, todayISO } from "@/lib/dates";
import { lecturesForDate, subjectName as subjectNameFor } from "@/lib/selectors";
import MonthCalendar from "@/components/calendar/MonthCalendar";
import DayModal from "@/components/calendar/DayModal";

export default function CalendarPage() {
  const {
    data,
    ready,
    cycleLectureStatus,
    cancelLectureOccurrence,
    moveLectureOccurrence,
    revertException,
    addExtraLecture,
  } = useAppData();
  const router = useRouter();

  const initial = fromISODate(todayISO());
  const [year, setYear] = useState(initial.getFullYear());
  const [month, setMonth] = useState(initial.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    if (ready && !data.setupComplete) router.replace("/setup");
  }, [ready, data.setupComplete, router]);

  if (!ready || !data.setupComplete) return null;

  const nameFor = (id: string) => subjectNameFor(data, id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-base-100">Calendar</h1>
        <p className="text-sm text-base-400">Click any day to mark attendance or handle exceptions.</p>
      </div>

      <MonthCalendar
        year={year}
        month={month}
        lecturesByDate={(date) => lecturesForDate(data, date)}
        onPrevMonth={() => {
          if (month === 0) {
            setMonth(11);
            setYear((y) => y - 1);
          } else {
            setMonth((m) => m - 1);
          }
        }}
        onNextMonth={() => {
          if (month === 11) {
            setMonth(0);
            setYear((y) => y + 1);
          } else {
            setMonth((m) => m + 1);
          }
        }}
        onSelectDate={setSelectedDate}
      />

      {selectedDate && (
        <DayModal
          date={selectedDate}
          lectures={lecturesForDate(data, selectedDate)}
          subjects={data.subjects}
          subjectName={nameFor}
          onCycle={cycleLectureStatus}
          onCancelOccurrence={cancelLectureOccurrence}
          onMoveOccurrence={moveLectureOccurrence}
          onRevertOccurrence={revertException}
          onAddExtra={addExtraLecture}
          onClose={() => setSelectedDate(null)}
        />
      )}
    </div>
  );
}
