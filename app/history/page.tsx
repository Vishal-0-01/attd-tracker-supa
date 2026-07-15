"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppData } from "@/lib/dataStore";
import HistoryTable from "@/components/history/HistoryTable";

export default function HistoryPage() {
  const { data, ready, cycleLectureStatus } = useAppData();
  const router = useRouter();

  useEffect(() => {
    if (ready && !data.setupComplete) router.replace("/setup");
  }, [ready, data.setupComplete, router]);

  if (!ready || !data.setupComplete) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-base-100">History</h1>
        <p className="text-sm text-base-400">Every lecture, individually. Click a status to change it.</p>
      </div>

      <HistoryTable lectures={data.lectures} subjects={data.subjects} onCycle={cycleLectureStatus} />
    </div>
  );
}
