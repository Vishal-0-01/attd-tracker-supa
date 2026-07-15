"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppData } from "@/lib/dataStore";
import SetupWizard from "@/components/setup/SetupWizard";

export default function SetupPage() {
  const { data, ready } = useAppData();
  const router = useRouter();

  useEffect(() => {
    if (ready && data.setupComplete) {
      router.replace("/");
    }
  }, [ready, data.setupComplete, router]);

  if (!ready) return null;

  return (
    <div>
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-semibold text-base-100">Let&apos;s set up your tracker</h1>
        <p className="mt-1 text-sm text-base-400">
          Three quick steps. You can always change these later in Settings.
        </p>
      </div>
      <SetupWizard />
    </div>
  );
}
