"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAppData } from "@/lib/dataStore";
import SemesterSettings from "@/components/settings/SemesterSettings";
import SubjectsSettings from "@/components/settings/SubjectsSettings";
import ExceptionsSettings from "@/components/settings/ExceptionsSettings";
import DangerZone from "@/components/settings/DangerZone";

export default function SettingsPage() {
  const {
    data,
    ready,
    updateSemester,
    addSubject,
    updateSubject,
    deleteSubject,
    revertException,
    deleteException,
  } = useAppData();
  const router = useRouter();

  useEffect(() => {
    if (ready && !data.setupComplete) router.replace("/setup");
  }, [ready, data.setupComplete, router]);

  if (!ready || !data.setupComplete || !data.semester) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-base-100">Settings</h1>
        <p className="text-sm text-base-400">Manage your semester, subjects, and timetable.</p>
      </div>

      <SemesterSettings semester={data.semester} onSave={updateSemester} />

      <SubjectsSettings
        subjects={data.subjects}
        onAdd={addSubject}
        onUpdate={updateSubject}
        onDelete={deleteSubject}
      />

      <section className="panel p-5 sm:p-6">
        <h2 className="text-sm font-medium text-base-400">Weekly timetable</h2>
        <p className="mt-1 text-sm text-base-400">
          Add, edit, or remove recurring lectures from the Timetable page.
        </p>
        <Link href="/timetable" className="btn-secondary mt-4 inline-flex">
          Open timetable
        </Link>
      </section>

      <ExceptionsSettings
        exceptions={data.exceptions}
        lectures={data.lectures}
        subjects={data.subjects}
        onRevert={revertException}
        onDeleteExtra={deleteException}
      />

      <DangerZone />
    </div>
  );
}
