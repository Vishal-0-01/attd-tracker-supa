// Row shapes as they exist in Supabase (snake_case columns). These mirror
// supabase/schema.sql exactly. Application code uses the camelCase types in
// types/index.ts instead; lib/db.ts converts between the two.

export interface SemesterRow {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  min_attendance: number;
  archived: boolean;
  setup_complete: boolean;
  last_generated_date: string | null;
  created_at: string;
}

export interface SubjectRow {
  id: string;
  semester_id: string;
  name: string;
  min_attendance: number;
  created_at: string;
}

export interface TimetableSlotRow {
  id: string;
  semester_id: string;
  subject_id: string;
  day: number;
  start_time: string;
  end_time: string;
  created_at: string;
}

export type LectureExceptionType = "cancelled" | "moved" | "extra";

export interface LectureExceptionRow {
  id: string;
  semester_id: string;
  subject_id: string;
  slot_id: string | null;
  type: LectureExceptionType;
  origin_date: string | null;
  date: string;
  start_time: string;
  end_time: string;
  created_at: string;
}

export type LectureStatusRow = "pending" | "present" | "absent" | "cancelled";

export interface LectureRow {
  id: string;
  semester_id: string;
  subject_id: string;
  slot_id: string | null;
  exception_id: string | null;
  date: string;
  start_time: string;
  end_time: string;
  status: LectureStatusRow;
  cancelled: boolean;
  moved: boolean;
  original_date: string | null;
  new_date: string | null;
  extra: boolean;
  created_at: string;
}
