"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppData } from "@/lib/dataStore";
import { computeStats } from "@/lib/calculations";
import { countedLectures, getPendingDays, lecturesForDate, subjectName as subjectNameFor } from "@/lib/selectors";
import { todayISO } from "@/lib/dates";
import OverallAttendance from "@/components/dashboard/OverallAttendance";
import TodayClasses from "@/components/dashboard/TodayClasses";
import SubjectList from "@/components/dashboard/SubjectList";
import PendingDays from "@/components/dashboard/PendingDays";
import DayLecturesModal from "@/components/DayLecturesModal";

export default function DashboardPage() {
  const { data, ready, cycleLectureStatus } = useAppData();
  const router = useRouter();
  const [pendingModalDate, setPendingModalDate] = useState<string | null>(null);

  useEffect(() => {
    if (ready && !data.setupComplete) {
      router.replace("/setup");
    }
  }, [ready, data.setupComplete, router]);

  if (!ready || !data.setupComplete || !data.semester) return null;

  const overallStats = computeStats(countedLectures(data.lectures), data.semester.minAttendance);
  const today = todayISO();
  const todaysLectures = lecturesForDate(data, today);
  const pendingDates = getPendingDays(data);
  const nameFor = (id: string) => subjectNameFor(data, id);

  return (
    <div className="space-y-6">
      <PendingDays dates={pendingDates} onSelect={setPendingModalDate} />

      <OverallAttendance stats={overallStats} minAttendance={data.semester.minAttendance} />

      <TodayClasses lectures={todaysLectures} subjectName={nameFor} onCycle={cycleLectureStatus} />

      <SubjectList subjects={data.subjects} />

      {pendingModalDate && (
        <DayLecturesModal
          date={pendingModalDate}
          lectures={lecturesForDate(data, pendingModalDate)}
          subjectName={nameFor}
          onCycle={cycleLectureStatus}
          onClose={() => setPendingModalDate(null)}
        />
      )}
    </div>
  );
}
