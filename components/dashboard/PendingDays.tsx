"use client";

import { formatDateShort } from "@/lib/dates";

export default function PendingDays({
  dates,
  onSelect,
}: {
  dates: string[];
  onSelect: (date: string) => void;
}) {
  if (dates.length === 0) return null;

  return (
    <section className="panel border-status-pending/30 bg-status-pending/5 p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-status-pending">Pending days</h2>
        <span className="rounded-full bg-status-pending/15 px-2 py-0.5 text-xs font-medium text-status-pending">
          {dates.length}
        </span>
      </div>
      <p className="mt-1 text-xs text-base-400">
        Attendance wasn&apos;t marked for these days. Click a date to catch up.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {dates.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => onSelect(d)}
            className="rounded-md border border-status-pending/30 bg-base-850 px-3 py-1.5 text-xs font-medium text-base-100 transition-colors hover:bg-base-800"
          >
            {formatDateShort(d)}
          </button>
        ))}
      </div>
    </section>
  );
}
