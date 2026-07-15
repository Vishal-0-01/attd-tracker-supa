"use client";

import { useAppData } from "@/lib/dataStore";

export default function AppGate({ children }: { children: React.ReactNode }) {
  const { ready, dbError, data } = useAppData();

  if (!ready) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <p className="text-sm text-base-400">Loading your data&hellip;</p>
      </div>
    );
  }

  // Only block the whole app for connection-level failures (no semester
  // loaded at all). Once data exists, surface save errors more quietly
  // instead of hiding the UI the person needs to fix things.
  if (dbError && !data.semester) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <h1 className="text-lg font-semibold text-base-100">Can&apos;t connect to Supabase</h1>
        <p className="mt-3 text-sm text-base-400">{dbError}</p>
        <p className="mt-4 text-xs text-base-500">
          Set <code className="rounded bg-base-800 px-1.5 py-0.5 font-mono">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
          and{" "}
          <code className="rounded bg-base-800 px-1.5 py-0.5 font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
          in your environment, run the schema in <code className="rounded bg-base-800 px-1.5 py-0.5 font-mono">supabase/schema.sql</code>,
          then reload. See the README for step-by-step instructions.
        </p>
      </div>
    );
  }

  return (
    <>
      {dbError && (
        <div className="mx-auto mb-4 max-w-6xl rounded-md border border-status-critical/30 bg-status-critical/10 px-4 py-2 text-xs text-status-critical">
          Couldn&apos;t save your last change to Supabase: {dbError}
        </div>
      )}
      {children}
    </>
  );
}
