"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppData } from "@/lib/dataStore";

export default function DangerZone() {
  const { archiveAndStartFresh, archiveCurrentSemester, data } = useAppData();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);

  return (
    <section className="panel border-status-critical/30 p-5 sm:p-6">
      <h2 className="text-sm font-medium text-status-critical">Danger zone</h2>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-base-800 pb-4">
        <div>
          <p className="text-sm font-medium text-base-100">Archive this semester</p>
          <p className="text-xs text-base-400">
            Keep all data as-is, but mark it archived. You can still browse it later.
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={archiveCurrentSemester} disabled={data.semester?.archived}>
          {data.semester?.archived ? "Archived" : "Archive"}
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-base-100">Start a new semester</p>
          <p className="text-xs text-base-400">
            Archives the current semester and runs setup again from scratch.
          </p>
        </div>
        {!confirming ? (
          <button type="button" className="btn-danger" onClick={() => setConfirming(true)}>
            Start new semester
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs text-base-400">Are you sure?</span>
            <button type="button" className="btn-secondary px-3 py-1.5 text-xs" onClick={() => setConfirming(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn-danger px-3 py-1.5 text-xs"
              onClick={() => {
                archiveAndStartFresh();
                router.push("/setup");
              }}
            >
              Confirm
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
