import { supabase } from "@/lib/supabaseClient";
import {
  Lecture,
  LectureException,
  Semester,
  Subject,
  TimetableSlot,
  Weekday,
} from "@/types";
import {
  LectureExceptionRow,
  LectureRow,
  SemesterRow,
  SubjectRow,
  TimetableSlotRow,
} from "@/types/database";

function requireClient() {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }
  return supabase;
}

// ---------------------------------------------------------------------------
// Row <-> app type mapping
// ---------------------------------------------------------------------------

function semesterFromRow(row: SemesterRow): Semester {
  return {
    id: row.id,
    name: row.name,
    startDate: row.start_date,
    endDate: row.end_date,
    minAttendance: Number(row.min_attendance),
    archived: row.archived,
  };
}

function subjectFromRow(row: SubjectRow): Subject {
  return {
    id: row.id,
    name: row.name,
    minAttendance: Number(row.min_attendance),
  };
}

function slotFromRow(row: TimetableSlotRow): TimetableSlot {
  return {
    id: row.id,
    day: row.day as Weekday,
    startTime: row.start_time,
    endTime: row.end_time,
    subjectId: row.subject_id,
  };
}

function exceptionFromRow(row: LectureExceptionRow): LectureException {
  return {
    id: row.id,
    type: row.type,
    slotId: row.slot_id ?? undefined,
    originDate: row.origin_date ?? undefined,
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    subjectId: row.subject_id,
  };
}

function lectureFromRow(row: LectureRow): Lecture {
  return {
    id: row.id,
    subjectId: row.subject_id,
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    status: row.status,
    cancelled: row.cancelled,
    moved: row.moved,
    originalDate: row.original_date ?? undefined,
    newDate: row.new_date ?? undefined,
    extra: row.extra,
    slotId: row.slot_id ?? undefined,
    exceptionId: row.exception_id ?? undefined,
  };
}

function lectureToRow(semesterId: string, l: Lecture): LectureRow {
  return {
    id: l.id,
    semester_id: semesterId,
    subject_id: l.subjectId,
    slot_id: l.slotId ?? null,
    exception_id: l.exceptionId ?? null,
    date: l.date,
    start_time: l.startTime,
    end_time: l.endTime,
    status: l.status,
    cancelled: l.cancelled,
    moved: l.moved,
    original_date: l.originalDate ?? null,
    new_date: l.newDate ?? null,
    extra: l.extra,
    created_at: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// Fetch
// ---------------------------------------------------------------------------

export interface FetchedAppData {
  semester: Semester | null;
  subjects: Subject[];
  timetable: TimetableSlot[];
  exceptions: LectureException[];
  lectures: Lecture[];
  setupComplete: boolean;
  lastGeneratedDate: string | null;
}

// Loads the single active (non-archived) semester and everything tied to it.
// Returns a fully empty shape if no semester exists yet (first run).
export async function fetchAppData(): Promise<FetchedAppData> {
  const db = requireClient();

  const { data: semesterRows, error: semesterError } = await db
    .from("semesters")
    .select("*")
    .eq("archived", false)
    .order("created_at", { ascending: false })
    .limit(1);

  if (semesterError) throw semesterError;

  const semesterRow = semesterRows?.[0] as SemesterRow | undefined;

  if (!semesterRow) {
    return {
      semester: null,
      subjects: [],
      timetable: [],
      exceptions: [],
      lectures: [],
      setupComplete: false,
      lastGeneratedDate: null,
    };
  }

  const semesterId = semesterRow.id;

  const [subjectsRes, slotsRes, exceptionsRes, lecturesRes] = await Promise.all([
    db.from("subjects").select("*").eq("semester_id", semesterId),
    db.from("timetable_slots").select("*").eq("semester_id", semesterId),
    db.from("lecture_exceptions").select("*").eq("semester_id", semesterId),
    db.from("lectures").select("*").eq("semester_id", semesterId),
  ]);

  if (subjectsRes.error) throw subjectsRes.error;
  if (slotsRes.error) throw slotsRes.error;
  if (exceptionsRes.error) throw exceptionsRes.error;
  if (lecturesRes.error) throw lecturesRes.error;

  return {
    semester: semesterFromRow(semesterRow),
    subjects: (subjectsRes.data as SubjectRow[]).map(subjectFromRow),
    timetable: (slotsRes.data as TimetableSlotRow[]).map(slotFromRow),
    exceptions: (exceptionsRes.data as LectureExceptionRow[]).map(exceptionFromRow),
    lectures: (lecturesRes.data as LectureRow[]).map(lectureFromRow),
    setupComplete: semesterRow.setup_complete,
    lastGeneratedDate: semesterRow.last_generated_date,
  };
}

// ---------------------------------------------------------------------------
// Semesters
// ---------------------------------------------------------------------------

export async function insertSemesterRow(
  semester: Semester,
  setupComplete: boolean,
  lastGeneratedDate: string | null
): Promise<void> {
  const db = requireClient();
  const { error } = await db.from("semesters").insert({
    id: semester.id,
    name: semester.name,
    start_date: semester.startDate,
    end_date: semester.endDate,
    min_attendance: semester.minAttendance,
    archived: semester.archived ?? false,
    setup_complete: setupComplete,
    last_generated_date: lastGeneratedDate,
  });
  if (error) throw error;
}

export async function updateSemesterRow(
  id: string,
  patch: Partial<{
    name: string;
    startDate: string;
    endDate: string;
    minAttendance: number;
    archived: boolean;
    setupComplete: boolean;
    lastGeneratedDate: string | null;
  }>
): Promise<void> {
  const db = requireClient();
  const row: Partial<SemesterRow> = {};
  if (patch.name !== undefined) row.name = patch.name;
  if (patch.startDate !== undefined) row.start_date = patch.startDate;
  if (patch.endDate !== undefined) row.end_date = patch.endDate;
  if (patch.minAttendance !== undefined) row.min_attendance = patch.minAttendance;
  if (patch.archived !== undefined) row.archived = patch.archived;
  if (patch.setupComplete !== undefined) row.setup_complete = patch.setupComplete;
  if (patch.lastGeneratedDate !== undefined) row.last_generated_date = patch.lastGeneratedDate;
  if (Object.keys(row).length === 0) return;
  const { error } = await db.from("semesters").update(row).eq("id", id);
  if (error) throw error;
}

export async function deleteSemesterRow(id: string): Promise<void> {
  const db = requireClient();
  const { error } = await db.from("semesters").delete().eq("id", id);
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// Subjects
// ---------------------------------------------------------------------------

export async function insertSubjectRows(semesterId: string, subjects: Subject[]): Promise<void> {
  if (subjects.length === 0) return;
  const db = requireClient();
  const rows = subjects.map((s) => ({
    id: s.id,
    semester_id: semesterId,
    name: s.name,
    min_attendance: s.minAttendance,
  }));
  const { error } = await db.from("subjects").insert(rows);
  if (error) throw error;
}

export async function updateSubjectRow(id: string, patch: Partial<Subject>): Promise<void> {
  const db = requireClient();
  const row: Partial<SubjectRow> = {};
  if (patch.name !== undefined) row.name = patch.name;
  if (patch.minAttendance !== undefined) row.min_attendance = patch.minAttendance;
  if (Object.keys(row).length === 0) return;
  const { error } = await db.from("subjects").update(row).eq("id", id);
  if (error) throw error;
}

export async function deleteSubjectRow(id: string): Promise<void> {
  const db = requireClient();
  const { error } = await db.from("subjects").delete().eq("id", id);
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// Timetable slots
// ---------------------------------------------------------------------------

export async function insertTimetableSlotRows(
  semesterId: string,
  slots: TimetableSlot[]
): Promise<void> {
  if (slots.length === 0) return;
  const db = requireClient();
  const rows = slots.map((s) => ({
    id: s.id,
    semester_id: semesterId,
    subject_id: s.subjectId,
    day: s.day,
    start_time: s.startTime,
    end_time: s.endTime,
  }));
  const { error } = await db.from("timetable_slots").insert(rows);
  if (error) throw error;
}

export async function updateTimetableSlotRow(
  id: string,
  patch: Partial<TimetableSlot>
): Promise<void> {
  const db = requireClient();
  const row: Partial<TimetableSlotRow> = {};
  if (patch.day !== undefined) row.day = patch.day;
  if (patch.startTime !== undefined) row.start_time = patch.startTime;
  if (patch.endTime !== undefined) row.end_time = patch.endTime;
  if (patch.subjectId !== undefined) row.subject_id = patch.subjectId;
  if (Object.keys(row).length === 0) return;
  const { error } = await db.from("timetable_slots").update(row).eq("id", id);
  if (error) throw error;
}

export async function deleteTimetableSlotRow(id: string): Promise<void> {
  const db = requireClient();
  const { error } = await db.from("timetable_slots").delete().eq("id", id);
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// Lecture exceptions
// ---------------------------------------------------------------------------

export async function insertExceptionRow(
  semesterId: string,
  exception: LectureException
): Promise<void> {
  const db = requireClient();
  const { error } = await db.from("lecture_exceptions").insert({
    id: exception.id,
    semester_id: semesterId,
    subject_id: exception.subjectId,
    slot_id: exception.slotId ?? null,
    type: exception.type,
    origin_date: exception.originDate ?? null,
    date: exception.date,
    start_time: exception.startTime,
    end_time: exception.endTime,
  });
  if (error) throw error;
}

export async function deleteExceptionRow(id: string): Promise<void> {
  const db = requireClient();
  const { error } = await db.from("lecture_exceptions").delete().eq("id", id);
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// Lectures
// ---------------------------------------------------------------------------

export async function insertLectureRows(semesterId: string, lectures: Lecture[]): Promise<void> {
  if (lectures.length === 0) return;
  const db = requireClient();
  const rows = lectures.map((l) => lectureToRow(semesterId, l));
  const { error } = await db.from("lectures").insert(rows);
  if (error) throw error;
}

export async function updateLectureRow(id: string, patch: Partial<Lecture>): Promise<void> {
  const db = requireClient();
  const row: Partial<LectureRow> = {};
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.cancelled !== undefined) row.cancelled = patch.cancelled;
  if (patch.moved !== undefined) row.moved = patch.moved;
  if (patch.date !== undefined) row.date = patch.date;
  if (patch.startTime !== undefined) row.start_time = patch.startTime;
  if (patch.endTime !== undefined) row.end_time = patch.endTime;
  if (patch.originalDate !== undefined) row.original_date = patch.originalDate ?? null;
  if (patch.newDate !== undefined) row.new_date = patch.newDate ?? null;
  if (patch.exceptionId !== undefined) row.exception_id = patch.exceptionId ?? null;
  if (Object.keys(row).length === 0) return;
  const { error } = await db.from("lectures").update(row).eq("id", id);
  if (error) throw error;
}

export async function deleteLectureRow(id: string): Promise<void> {
  const db = requireClient();
  const { error } = await db.from("lectures").delete().eq("id", id);
  if (error) throw error;
}
