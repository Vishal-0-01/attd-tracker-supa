"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppData } from "@/lib/dataStore";
import Step1Semester, { SemesterDraft, defaultSemesterDraft } from "./Step1Semester";
import Step2Subjects, { SubjectDraft } from "./Step2Subjects";
import Step3Timetable, { TimetableDraft } from "./Step3Timetable";

const STEPS = ["Semester", "Subjects", "Timetable"];

export default function SetupWizard() {
  const router = useRouter();
  const { commitSetup } = useAppData();

  const [step, setStep] = useState(0);
  const [semesterDraft, setSemesterDraft] = useState<SemesterDraft>(defaultSemesterDraft());
  const [subjectDrafts, setSubjectDrafts] = useState<SubjectDraft[]>([]);
  const [timetableDrafts, setTimetableDrafts] = useState<TimetableDraft[]>([]);

  function handleFinish(slots: TimetableDraft[]) {
    commitSetup(
      semesterDraft,
      subjectDrafts.map((s) => ({
        tempId: s.tempId,
        name: s.name,
        minAttendance: s.minAttendance,
      })),
      slots.map((s) => ({
        day: s.day,
        startTime: s.startTime,
        endTime: s.endTime,
        subjectTempId: s.subjectTempId,
      }))
    );
    router.push("/");
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-2">
          {STEPS.map((label, i) => (
            <div key={label} className="flex flex-1 items-center gap-2">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                  i <= step ? "bg-signal text-base-950" : "bg-base-800 text-base-400"
                }`}
              >
                {i + 1}
              </div>
              <span
                className={`text-sm font-medium ${
                  i <= step ? "text-base-100" : "text-base-500"
                }`}
              >
                {label}
              </span>
              {i < STEPS.length - 1 && <div className="h-px flex-1 bg-base-700" />}
            </div>
          ))}
        </div>
      </div>

      {step === 0 && (
        <Step1Semester
          initial={semesterDraft}
          onNext={(draft) => {
            setSemesterDraft(draft);
            setStep(1);
          }}
        />
      )}
      {step === 1 && (
        <Step2Subjects
          initial={subjectDrafts}
          onBack={() => setStep(0)}
          onNext={(drafts) => {
            setSubjectDrafts(drafts);
            setStep(2);
          }}
        />
      )}
      {step === 2 && (
        <Step3Timetable
          subjects={subjectDrafts}
          initial={timetableDrafts}
          onBack={() => setStep(1)}
          onFinish={(slots) => {
            setTimetableDrafts(slots);
            handleFinish(slots);
          }}
        />
      )}
    </div>
  );
}
