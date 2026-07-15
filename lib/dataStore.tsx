"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AppData,
  ExceptionType,
  Lecture,
  LectureException,
  LectureStatus,
  Semester,
  Subject,
  TimetableSlot,
  Weekday,
} from "@/types";
import { syncLectures, cycleStatus } from "@/lib/lectures";
import { compareDates, todayISO } from "@/lib/dates";
import { generateId } from "@/lib/id";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import * as db from "@/lib/db";

const DEFAULT_DATA: AppData = {
  semester: null,
  subjects: [],
  timetable: [],
  exceptions: [],
  lectures: [],
  archivedSemesters: [],
  setupComplete: false,
  lastGeneratedDate: null,
};

// Pure: generates any lecture occurrences that are newly due (e.g. a new day
// has started) from the timetable + exceptions. Never mutates status on
// existing records.
function regenerate(data: AppData): AppData {
  if (!data.semester) return data;
  const upto =
    compareDates(todayISO(), data.semester.endDate) > 0
      ? data.semester.endDate
      : todayISO();
  const lectures = syncLectures(
    data.semester,
    data.timetable,
    data.exceptions,
    data.lectures,
    upto
  );
  return { ...data, lectures, lastGeneratedDate: upto };
}

interface DataContextValue {
  data: AppData;
  ready: boolean;
  dbError: string | null;
  createSemester: (s: Omit<Semester, "id">) => void;
  updateSemester: (s: Partial<Semester>) => void;
  addSubject: (name: string, minAttendance: number) => void;
  updateSubject: (id: string, patch: Partial<Subject>) => void;
  deleteSubject: (id: string) => void;
  addTimetableSlot: (slot: Omit<TimetableSlot, "id">) => void;
  updateTimetableSlot: (id: string, patch: Partial<TimetableSlot>) => void;
  deleteTimetableSlot: (id: string) => void;
  addException: (
    type: ExceptionType,
    payload: Omit<LectureException, "id" | "type">
  ) => void;
  deleteException: (id: string) => void;
  cancelLectureOccurrence: (lectureId: string) => void;
  moveLectureOccurrence: (
    lectureId: string,
    newDate: string,
    newStartTime: string,
    newEndTime: string
  ) => void;
  addExtraLecture: (
    date: string,
    startTime: string,
    endTime: string,
    subjectId: string
  ) => void;
  revertException: (lectureId: string) => void;
  setLectureStatus: (lectureId: string, status: LectureStatus) => void;
  cycleLectureStatus: (lectureId: string) => void;
  completeSetup: () => void;
  commitSetup: (
    semester: Omit<Semester, "id">,
    subjects: { tempId: string; name: string; minAttendance: number }[],
    slots: { day: Weekday; startTime: string; endTime: string; subjectTempId: string }[]
  ) => void;
  archiveCurrentSemester: () => void;
  startNewSemester: (s: Omit<Semester, "id">) => void;
  archiveAndStartFresh: () => void;
  resetAll: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(DEFAULT_DATA);
  const [ready, setReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const dataRef = useRef(data);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  // Fetches the full current app state from Supabase, regenerates any
  // lectures newly due since last visit, persists those, and syncs local
  // state. This is what makes opening the app on another device show the
  // exact same data automatically.
  const loadFromServer = useCallback(async () => {
    try {
      const fetched = await db.fetchAppData();
      const merged: AppData = {
        semester: fetched.semester,
        subjects: fetched.subjects,
        timetable: fetched.timetable,
        exceptions: fetched.exceptions,
        lectures: fetched.lectures,
        archivedSemesters: [],
        setupComplete: fetched.setupComplete,
        lastGeneratedDate: fetched.lastGeneratedDate,
      };
      const regenerated = regenerate(merged);

      if (regenerated.semester) {
        const prevIds = new Set(merged.lectures.map((l) => l.id));
        const newLectures = regenerated.lectures.filter((l) => !prevIds.has(l.id));
        if (newLectures.length > 0) {
          await db.insertLectureRows(regenerated.semester.id, newLectures);
        }
        if (regenerated.lastGeneratedDate !== fetched.lastGeneratedDate) {
          await db.updateSemesterRow(regenerated.semester.id, {
            lastGeneratedDate: regenerated.lastGeneratedDate,
          });
        }
      }

      setData(regenerated);
      setDbError(null);
    } catch (err) {
      setDbError(
        err instanceof Error ? err.message : "Failed to load data from Supabase."
      );
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setDbError(
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your environment (see .env.example)."
      );
      setReady(true);
      return;
    }
    loadFromServer();
  }, [loadFromServer]);

  // Realtime: any change made from another device (or tab) triggers a
  // debounced refetch so this session automatically stays in sync.
  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const scheduleReload = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        loadFromServer();
      }, 700);
    };

    const channel = supabase
      .channel("attendance-tracker-sync")
      .on("postgres_changes", { event: "*", schema: "public", table: "semesters" }, scheduleReload)
      .on("postgres_changes", { event: "*", schema: "public", table: "subjects" }, scheduleReload)
      .on("postgres_changes", { event: "*", schema: "public", table: "timetable_slots" }, scheduleReload)
      .on("postgres_changes", { event: "*", schema: "public", table: "lecture_exceptions" }, scheduleReload)
      .on("postgres_changes", { event: "*", schema: "public", table: "lectures" }, scheduleReload)
      .subscribe();

    return () => {
      if (timer) clearTimeout(timer);
      supabase?.removeChannel(channel);
    };
  }, [loadFromServer]);

  // Generic helper used by nearly every action below:
  // 1. Computes the new state locally (pure, synchronous) so the UI updates instantly.
  // 2. Regenerates any lectures that are newly due.
  // 3. Persists the entity-specific change, then persists any newly generated lecture rows.
  const applyMutation = useCallback(
    async (
      mutateFn: (prev: AppData) => AppData,
      persist: (prev: AppData, mutated: AppData) => Promise<void>
    ) => {
      const prev = dataRef.current;
      const mutated = mutateFn(prev);
      const regenerated = regenerate(mutated);
      setData(regenerated);

      try {
        await persist(prev, mutated);

        if (regenerated.semester) {
          const knownIds = new Set(mutated.lectures.map((l) => l.id));
          const newLectures = regenerated.lectures.filter((l) => !knownIds.has(l.id));
          if (newLectures.length > 0) {
            await db.insertLectureRows(regenerated.semester.id, newLectures);
          }
          if (regenerated.lastGeneratedDate !== prev.lastGeneratedDate) {
            await db.updateSemesterRow(regenerated.semester.id, {
              lastGeneratedDate: regenerated.lastGeneratedDate,
            });
          }
        }
        setDbError(null);
      } catch (err) {
        setDbError(
          err instanceof Error ? err.message : "Failed to save changes to Supabase."
        );
      }
    },
    []
  );

  const createSemester = useCallback(
    (s: Omit<Semester, "id">) => {
      applyMutation(
        (prev) => ({ ...prev, semester: { ...s, id: generateId() } }),
        async (_prev, mutated) => {
          if (mutated.semester) {
            await db.insertSemesterRow(mutated.semester, mutated.setupComplete, mutated.lastGeneratedDate);
          }
        }
      );
    },
    [applyMutation]
  );

  const updateSemester = useCallback(
    (patch: Partial<Semester>) => {
      applyMutation(
        (prev) =>
          prev.semester ? { ...prev, semester: { ...prev.semester, ...patch } } : prev,
        async (_prev, mutated) => {
          if (mutated.semester) await db.updateSemesterRow(mutated.semester.id, patch);
        }
      );
    },
    [applyMutation]
  );

  const addSubject = useCallback(
    (name: string, minAttendance: number) => {
      applyMutation(
        (prev) => ({
          ...prev,
          subjects: [...prev.subjects, { id: generateId(), name, minAttendance }],
        }),
        async (_prev, mutated) => {
          if (!mutated.semester) return;
          const newSubject = mutated.subjects[mutated.subjects.length - 1];
          await db.insertSubjectRows(mutated.semester.id, [newSubject]);
        }
      );
    },
    [applyMutation]
  );

  const updateSubject = useCallback(
    (id: string, patch: Partial<Subject>) => {
      applyMutation(
        (prev) => ({
          ...prev,
          subjects: prev.subjects.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        }),
        async () => {
          await db.updateSubjectRow(id, patch);
        }
      );
    },
    [applyMutation]
  );

  const deleteSubject = useCallback(
    (id: string) => {
      applyMutation(
        (prev) => ({
          ...prev,
          subjects: prev.subjects.filter((s) => s.id !== id),
          timetable: prev.timetable.filter((t) => t.subjectId !== id),
          exceptions: prev.exceptions.filter((e) => e.subjectId !== id),
          lectures: prev.lectures.filter((l) => l.subjectId !== id),
        }),
        async () => {
          // Cascades in the database remove related timetable slots,
          // exceptions, and lectures automatically.
          await db.deleteSubjectRow(id);
        }
      );
    },
    [applyMutation]
  );

  const addTimetableSlot = useCallback(
    (slot: Omit<TimetableSlot, "id">) => {
      applyMutation(
        (prev) => ({
          ...prev,
          timetable: [...prev.timetable, { ...slot, id: generateId() }],
        }),
        async (_prev, mutated) => {
          if (!mutated.semester) return;
          const newSlot = mutated.timetable[mutated.timetable.length - 1];
          await db.insertTimetableSlotRows(mutated.semester.id, [newSlot]);
        }
      );
    },
    [applyMutation]
  );

  const updateTimetableSlot = useCallback(
    (id: string, patch: Partial<TimetableSlot>) => {
      applyMutation(
        (prev) => ({
          ...prev,
          timetable: prev.timetable.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        }),
        async () => {
          await db.updateTimetableSlotRow(id, patch);
        }
      );
    },
    [applyMutation]
  );

  const deleteTimetableSlot = useCallback(
    (id: string) => {
      applyMutation(
        (prev) => ({
          ...prev,
          timetable: prev.timetable.filter((t) => t.id !== id),
          exceptions: prev.exceptions.filter((e) => e.slotId !== id),
          // Mirrors the database's ON DELETE SET NULL for lectures.slot_id:
          // historical lecture records survive, just no longer linked to a slot.
          lectures: prev.lectures.map((l) =>
            l.slotId === id ? { ...l, slotId: undefined } : l
          ),
        }),
        async () => {
          // Cascades remove exceptions tied to this slot; lecture rows keep
          // their history with slot_id set to null.
          await db.deleteTimetableSlotRow(id);
        }
      );
    },
    [applyMutation]
  );

  const addException = useCallback(
    (type: ExceptionType, payload: Omit<LectureException, "id" | "type">) => {
      applyMutation(
        (prev) => ({
          ...prev,
          exceptions: [...prev.exceptions, { ...payload, id: generateId(), type }],
        }),
        async (_prev, mutated) => {
          if (!mutated.semester) return;
          const newException = mutated.exceptions[mutated.exceptions.length - 1];
          await db.insertExceptionRow(mutated.semester.id, newException);
        }
      );
    },
    [applyMutation]
  );

  const deleteException = useCallback(
    (id: string) => {
      applyMutation(
        (prev) => ({
          ...prev,
          exceptions: prev.exceptions.filter((e) => e.id !== id),
          lectures: prev.lectures.filter((l) => l.exceptionId !== id),
        }),
        async () => {
          // Cascades remove the linked lecture row too.
          await db.deleteExceptionRow(id);
        }
      );
    },
    [applyMutation]
  );

  // Cancels a single occurrence of a recurring lecture without touching the
  // weekly timetable. Creates a "cancelled" exception and marks the existing
  // lecture record accordingly, in place.
  const cancelLectureOccurrence = useCallback(
    (lectureId: string) => {
      applyMutation(
        (prev) => {
          const lecture = prev.lectures.find((l) => l.id === lectureId);
          if (!lecture || !lecture.slotId) return prev;
          const exceptionId = generateId();
          const exception: LectureException = {
            id: exceptionId,
            type: "cancelled",
            slotId: lecture.slotId,
            originDate: lecture.date,
            date: lecture.date,
            startTime: lecture.startTime,
            endTime: lecture.endTime,
            subjectId: lecture.subjectId,
          };
          return {
            ...prev,
            exceptions: [...prev.exceptions, exception],
            lectures: prev.lectures.map((l) =>
              l.id === lectureId
                ? { ...l, status: "cancelled", cancelled: true, exceptionId }
                : l
            ),
          };
        },
        async (prev, mutated) => {
          const originalLecture = prev.lectures.find((l) => l.id === lectureId);
          if (!originalLecture || !originalLecture.slotId || !mutated.semester) return;
          const exception = mutated.exceptions[mutated.exceptions.length - 1];
          await db.insertExceptionRow(mutated.semester.id, exception);
          await db.updateLectureRow(lectureId, {
            status: "cancelled",
            cancelled: true,
            exceptionId: exception.id,
          });
        }
      );
    },
    [applyMutation]
  );

  // Moves a single occurrence of a recurring lecture to a new date/time.
  // The weekly timetable is untouched; only this one occurrence changes.
  const moveLectureOccurrence = useCallback(
    (lectureId: string, newDate: string, newStartTime: string, newEndTime: string) => {
      applyMutation(
        (prev) => {
          const lecture = prev.lectures.find((l) => l.id === lectureId);
          if (!lecture || !lecture.slotId) return prev;
          const exceptionId = generateId();
          const exception: LectureException = {
            id: exceptionId,
            type: "moved",
            slotId: lecture.slotId,
            originDate: lecture.date,
            date: newDate,
            startTime: newStartTime,
            endTime: newEndTime,
            subjectId: lecture.subjectId,
          };
          return {
            ...prev,
            exceptions: [...prev.exceptions, exception],
            lectures: prev.lectures.map((l) =>
              l.id === lectureId
                ? {
                    ...l,
                    date: newDate,
                    startTime: newStartTime,
                    endTime: newEndTime,
                    status: "pending",
                    moved: true,
                    originalDate: lecture.date,
                    newDate,
                    exceptionId,
                  }
                : l
            ),
          };
        },
        async (prev, mutated) => {
          const originalLecture = prev.lectures.find((l) => l.id === lectureId);
          if (!originalLecture || !originalLecture.slotId || !mutated.semester) return;
          const exception = mutated.exceptions[mutated.exceptions.length - 1];
          await db.insertExceptionRow(mutated.semester.id, exception);
          await db.updateLectureRow(lectureId, {
            date: newDate,
            startTime: newStartTime,
            endTime: newEndTime,
            status: "pending",
            moved: true,
            originalDate: originalLecture.date,
            newDate,
            exceptionId: exception.id,
          });
        }
      );
    },
    [applyMutation]
  );

  // Reverts a cancelled or moved occurrence back to its original recurring
  // slot by discarding the exception and letting regeneration rebuild it.
  const revertException = useCallback(
    (lectureId: string) => {
      applyMutation(
        (prev) => {
          const lecture = prev.lectures.find((l) => l.id === lectureId);
          if (!lecture) return prev;
          return {
            ...prev,
            exceptions: lecture.exceptionId
              ? prev.exceptions.filter((e) => e.id !== lecture.exceptionId)
              : prev.exceptions,
            lectures: prev.lectures.filter((l) => l.id !== lectureId),
          };
        },
        async (prev) => {
          const lecture = prev.lectures.find((l) => l.id === lectureId);
          if (!lecture) return;
          if (lecture.exceptionId) {
            // Cascades remove the lecture row too.
            await db.deleteExceptionRow(lecture.exceptionId);
          } else {
            await db.deleteLectureRow(lectureId);
          }
        }
      );
    },
    [applyMutation]
  );

  // Adds a one-off extra lecture on a specific date, outside the recurring timetable.
  const addExtraLecture = useCallback(
    (date: string, startTime: string, endTime: string, subjectId: string) => {
      applyMutation(
        (prev) => {
          const exceptionId = generateId();
          const exception: LectureException = {
            id: exceptionId,
            type: "extra",
            date,
            startTime,
            endTime,
            subjectId,
          };
          const lecture: Lecture = {
            id: generateId(),
            subjectId,
            date,
            startTime,
            endTime,
            status: "pending",
            cancelled: false,
            moved: false,
            extra: true,
            exceptionId,
          };
          return {
            ...prev,
            exceptions: [...prev.exceptions, exception],
            lectures: [...prev.lectures, lecture],
          };
        },
        async (_prev, mutated) => {
          if (!mutated.semester) return;
          const exception = mutated.exceptions[mutated.exceptions.length - 1];
          const lecture = mutated.lectures[mutated.lectures.length - 1];
          await db.insertExceptionRow(mutated.semester.id, exception);
          await db.insertLectureRows(mutated.semester.id, [lecture]);
        }
      );
    },
    [applyMutation]
  );

  const setLectureStatus = useCallback(
    (lectureId: string, status: LectureStatus) => {
      applyMutation(
        (prev) => ({
          ...prev,
          lectures: prev.lectures.map((l) => (l.id === lectureId ? { ...l, status } : l)),
        }),
        async () => {
          await db.updateLectureRow(lectureId, { status });
        }
      );
    },
    [applyMutation]
  );

  const cycleLectureStatus = useCallback(
    (lectureId: string) => {
      applyMutation(
        (prev) => ({
          ...prev,
          lectures: prev.lectures.map((l) =>
            l.id === lectureId ? { ...l, status: cycleStatus(l.status) } : l
          ),
        }),
        async (_prev, mutated) => {
          const updated = mutated.lectures.find((l) => l.id === lectureId);
          if (updated) await db.updateLectureRow(lectureId, { status: updated.status });
        }
      );
    },
    [applyMutation]
  );

  const completeSetup = useCallback(() => {
    applyMutation(
      (prev) => ({ ...prev, setupComplete: true }),
      async (_prev, mutated) => {
        if (mutated.semester) {
          await db.updateSemesterRow(mutated.semester.id, { setupComplete: true });
        }
      }
    );
  }, [applyMutation]);

  // Atomically creates the semester, subjects, and timetable slots together,
  // resolving temporary draft ids to real generated ids in one pass. This
  // avoids relying on async state updates to chain dependent creations.
  const commitSetup = useCallback(
    (
      semester: Omit<Semester, "id">,
      subjects: { tempId: string; name: string; minAttendance: number }[],
      slots: { day: Weekday; startTime: string; endTime: string; subjectTempId: string }[]
    ) => {
      applyMutation(
        (prev) => {
          const newSemester: Semester = { ...semester, id: generateId() };
          const idMap = new Map<string, string>();
          const newSubjects: Subject[] = subjects.map((s) => {
            const id = generateId();
            idMap.set(s.tempId, id);
            return { id, name: s.name, minAttendance: s.minAttendance };
          });
          const newSlots: TimetableSlot[] = slots
            .filter((s) => idMap.has(s.subjectTempId))
            .map((s) => ({
              id: generateId(),
              day: s.day,
              startTime: s.startTime,
              endTime: s.endTime,
              subjectId: idMap.get(s.subjectTempId)!,
            }));

          return {
            ...prev,
            semester: newSemester,
            subjects: newSubjects,
            timetable: newSlots,
            exceptions: [],
            lectures: [],
            setupComplete: true,
          };
        },
        async (_prev, mutated) => {
          if (!mutated.semester) return;
          await db.insertSemesterRow(mutated.semester, true, null);
          await db.insertSubjectRows(mutated.semester.id, mutated.subjects);
          await db.insertTimetableSlotRows(mutated.semester.id, mutated.timetable);
        }
      );
    },
    [applyMutation]
  );

  const archiveCurrentSemester = useCallback(() => {
    applyMutation(
      (prev) => {
        if (!prev.semester) return prev;
        return { ...prev, semester: { ...prev.semester, archived: true } };
      },
      async (_prev, mutated) => {
        if (mutated.semester) await db.updateSemesterRow(mutated.semester.id, { archived: true });
      }
    );
  }, [applyMutation]);

  const startNewSemester = useCallback(
    (s: Omit<Semester, "id">) => {
      applyMutation(
        (prev) => ({
          ...prev,
          semester: { ...s, id: generateId() },
          subjects: [],
          timetable: [],
          exceptions: [],
          lectures: [],
          setupComplete: false,
        }),
        async (prev, mutated) => {
          if (prev.semester) await db.updateSemesterRow(prev.semester.id, { archived: true });
          if (mutated.semester) {
            await db.insertSemesterRow(mutated.semester, false, null);
          }
        }
      );
    },
    [applyMutation]
  );

  // Archives the current semester (if any) and clears active data so the
  // setup wizard runs again from a blank slate for a brand new semester.
  const archiveAndStartFresh = useCallback(() => {
    applyMutation(
      (prev) => ({
        ...prev,
        semester: null,
        subjects: [],
        timetable: [],
        exceptions: [],
        lectures: [],
        setupComplete: false,
      }),
      async (prev) => {
        if (prev.semester) await db.updateSemesterRow(prev.semester.id, { archived: true });
      }
    );
  }, [applyMutation]);

  const resetAll = useCallback(() => {
    (async () => {
      const prev = dataRef.current;
      try {
        if (prev.semester) await db.deleteSemesterRow(prev.semester.id);
        setDbError(null);
      } catch (err) {
        setDbError(err instanceof Error ? err.message : "Failed to reset data in Supabase.");
      }
      setData(DEFAULT_DATA);
    })();
  }, []);

  const value = useMemo<DataContextValue>(
    () => ({
      data,
      ready,
      dbError,
      createSemester,
      updateSemester,
      addSubject,
      updateSubject,
      deleteSubject,
      addTimetableSlot,
      updateTimetableSlot,
      deleteTimetableSlot,
      addException,
      deleteException,
      cancelLectureOccurrence,
      moveLectureOccurrence,
      addExtraLecture,
      revertException,
      setLectureStatus,
      cycleLectureStatus,
      completeSetup,
      commitSetup,
      archiveCurrentSemester,
      startNewSemester,
      archiveAndStartFresh,
      resetAll,
    }),
    [
      data,
      ready,
      dbError,
      createSemester,
      updateSemester,
      addSubject,
      updateSubject,
      deleteSubject,
      addTimetableSlot,
      updateTimetableSlot,
      deleteTimetableSlot,
      addException,
      deleteException,
      cancelLectureOccurrence,
      moveLectureOccurrence,
      addExtraLecture,
      revertException,
      setLectureStatus,
      cycleLectureStatus,
      completeSetup,
      commitSetup,
      archiveCurrentSemester,
      startNewSemester,
      archiveAndStartFresh,
      resetAll,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useAppData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useAppData must be used within DataProvider");
  return ctx;
}

// Re-export a couple of small pure helpers used across many components.
export { type Weekday };
