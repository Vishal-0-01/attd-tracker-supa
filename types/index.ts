// Day of week: 0 = Sunday ... 6 = Saturday (matches JS Date#getDay)
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type LectureStatus = "pending" | "present" | "absent" | "cancelled";

export interface Semester {
  id: string;
  name: string;
  startDate: string; // ISO yyyy-mm-dd
  endDate: string; // ISO yyyy-mm-dd
  minAttendance: number; // percentage, e.g. 75
  archived?: boolean;
}

export interface Subject {
  id: string;
  name: string;
  minAttendance: number; // percentage, e.g. 75
  archived?: boolean;
}

// A recurring weekly timetable slot.
export interface TimetableSlot {
  id: string;
  day: Weekday;
  startTime: string; // "HH:MM" 24hr
  endTime: string; // "HH:MM" 24hr
  subjectId: string;
}

export type ExceptionType = "cancelled" | "moved" | "extra";

// A one-off change to a specific date. The weekly timetable itself never changes.
export interface LectureException {
  id: string;
  type: ExceptionType;
  // For "cancelled" and "moved": refers to the recurring slot being altered on originDate.
  slotId?: string;
  // The original date the recurring lecture would have occurred on (for cancelled / moved).
  originDate?: string; // ISO yyyy-mm-dd
  // For "moved" and "extra": the date/time the lecture now occurs.
  date: string; // ISO yyyy-mm-dd
  startTime: string; // "HH:MM"
  endTime: string; // "HH:MM"
  subjectId: string;
}

// A concrete, individual occurrence of a lecture on a specific date. This is
// the only place attendance status is stored. Percentages are always derived.
export interface Lecture {
  id: string;
  subjectId: string;
  date: string; // ISO yyyy-mm-dd
  startTime: string; // "HH:MM"
  endTime: string; // "HH:MM"
  status: LectureStatus;
  cancelled: boolean;
  moved: boolean;
  originalDate?: string; // set when moved: the date it was originally scheduled
  newDate?: string; // set when moved: the date it now occurs on (== date)
  extra: boolean; // true if this was an ad-hoc extra lecture, not from the timetable
  slotId?: string; // originating recurring slot, if any
  exceptionId?: string; // originating exception, if any
}

export interface AppData {
  semester: Semester | null;
  subjects: Subject[];
  timetable: TimetableSlot[];
  exceptions: LectureException[];
  lectures: Lecture[];
  archivedSemesters: {
    semester: Semester;
    subjects: Subject[];
    timetable: TimetableSlot[];
    exceptions: LectureException[];
    lectures: Lecture[];
  }[];
  setupComplete: boolean;
  lastGeneratedDate: string | null; // last date up to which lectures were auto-generated
}

export interface AttendanceStats {
  attended: number;
  total: number; // total counted classes (excludes cancelled & pending)
  percentage: number; // 0-100, NaN-safe (0 when total is 0)
  status: "safe" | "warning" | "critical";
}

export interface AdvisorResult {
  canMiss: number; // classes that can still be missed and stay at/above minimum
  needToAttend: number; // consecutive classes needed to reach minimum, 0 if already there
  ifAttendNext: number; // percentage after attending next class
  ifMissNext: number; // percentage after missing next class
}
