"use client";

import { Lecture, LectureStatus } from "@/types";

const CONFIG: Record<
  LectureStatus,
  { label: string; text: string; bg: string; border: string }
> = {
  pending: {
    label: "Pending",
    text: "text-status-pending",
    bg: "bg-status-pending/10",
    border: "border-status-pending/30",
  },
  present: {
    label: "Present",
    text: "text-status-safe",
    bg: "bg-status-safe/10",
    border: "border-status-safe/30",
  },
  absent: {
    label: "Absent",
    text: "text-status-critical",
    bg: "bg-status-critical/10",
    border: "border-status-critical/30",
  },
  cancelled: {
    label: "Cancelled",
    text: "text-status-cancelled",
    bg: "bg-status-cancelled/10",
    border: "border-status-cancelled/30",
  },
};

export default function LectureStatusControl({
  lecture,
  onCycle,
}: {
  lecture: Lecture;
  onCycle: (lectureId: string) => void;
}) {
  const cfg = CONFIG[lecture.status];
  return (
    <button
      type="button"
      onClick={() => onCycle(lecture.id)}
      className={`min-w-[92px] rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${cfg.bg} ${cfg.text} ${cfg.border} hover:brightness-125`}
      title="Click to cycle: Pending -> Present -> Absent -> Cancelled"
    >
      {cfg.label}
    </button>
  );
}
