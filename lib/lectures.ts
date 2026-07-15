import { Lecture, LectureException, Semester, TimetableSlot } from "@/types";
import { addDays, compareDates, getWeekday, isAfter } from "@/lib/dates";
import { generateId } from "@/lib/id";

export interface EffectiveLecture {
  subjectId: string;
  date: string;
  startTime: string;
  endTime: string;
  slotId?: string;
  exceptionId?: string;
  cancelled: boolean;
  moved: boolean;
  extra: boolean;
  originalDate?: string;
}

// Compute what lectures should occur on a given date, combining the
// recurring weekly timetable with any one-off exceptions for that date.
export function getEffectiveLecturesForDate(
  date: string,
  timetable: TimetableSlot[],
  exceptions: LectureException[]
): EffectiveLecture[] {
  const weekday = getWeekday(date);
  const results: EffectiveLecture[] = [];

  const baseSlots = timetable.filter((s) => s.day === weekday);

  for (const slot of baseSlots) {
    const alteringException = exceptions.find(
      (e) =>
        e.slotId === slot.id &&
        e.originDate === date &&
        (e.type === "cancelled" || e.type === "moved")
    );

    if (alteringException?.type === "cancelled") {
      results.push({
        subjectId: slot.subjectId,
        date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        slotId: slot.id,
        exceptionId: alteringException.id,
        cancelled: true,
        moved: false,
        extra: false,
      });
      continue;
    }

    if (alteringException?.type === "moved") {
      // The lecture leaves this date entirely; it will appear on its new date instead.
      continue;
    }

    results.push({
      subjectId: slot.subjectId,
      date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      slotId: slot.id,
      cancelled: false,
      moved: false,
      extra: false,
    });
  }

  // Lectures moved INTO this date from elsewhere.
  for (const e of exceptions) {
    if (e.type === "moved" && e.date === date) {
      results.push({
        subjectId: e.subjectId,
        date,
        startTime: e.startTime,
        endTime: e.endTime,
        slotId: e.slotId,
        exceptionId: e.id,
        cancelled: false,
        moved: true,
        extra: false,
        originalDate: e.originDate,
      });
    }
    if (e.type === "extra" && e.date === date) {
      results.push({
        subjectId: e.subjectId,
        date,
        startTime: e.startTime,
        endTime: e.endTime,
        exceptionId: e.id,
        cancelled: false,
        moved: false,
        extra: true,
      });
    }
  }

  results.sort((a, b) => (a.startTime < b.startTime ? -1 : 1));
  return results;
}

// Ensure a Lecture record exists for every effective lecture between the
// semester start and `uptoDate` (inclusive). Idempotent: safe to call repeatedly.
export function syncLectures(
  semester: Semester,
  timetable: TimetableSlot[],
  exceptions: LectureException[],
  existingLectures: Lecture[],
  uptoDate: string
): Lecture[] {
  const lectures = [...existingLectures];
  const endBound = isAfter(uptoDate, semester.endDate)
    ? semester.endDate
    : uptoDate;

  if (compareDates(semester.startDate, endBound) > 0) {
    return lectures;
  }

  const existingBySlotDate = new Set(
    lectures
      .filter((l) => l.slotId && !l.moved && !l.extra)
      .map((l) => `${l.slotId}__${l.date}`)
  );
  const existingByException = new Set(
    lectures.filter((l) => l.exceptionId).map((l) => l.exceptionId)
  );

  let cursor = semester.startDate;
  let guard = 0;
  while (compareDates(cursor, endBound) <= 0 && guard < 10000) {
    guard++;
    const effective = getEffectiveLecturesForDate(cursor, timetable, exceptions);

    for (const eff of effective) {
      if (eff.moved || eff.extra) {
        if (eff.exceptionId && existingByException.has(eff.exceptionId)) continue;
      } else {
        const key = `${eff.slotId}__${eff.date}`;
        if (existingBySlotDate.has(key)) continue;
      }

      const lecture: Lecture = {
        id: generateId(),
        subjectId: eff.subjectId,
        date: eff.date,
        startTime: eff.startTime,
        endTime: eff.endTime,
        status: eff.cancelled ? "cancelled" : "pending",
        cancelled: eff.cancelled,
        moved: eff.moved,
        originalDate: eff.originalDate,
        newDate: eff.moved ? eff.date : undefined,
        extra: eff.extra,
        slotId: eff.slotId,
        exceptionId: eff.exceptionId,
      };
      lectures.push(lecture);

      if (eff.moved || eff.extra) {
        if (eff.exceptionId) existingByException.add(eff.exceptionId);
      } else {
        existingBySlotDate.add(`${eff.slotId}__${eff.date}`);
      }
    }

    cursor = addDays(cursor, 1);
  }

  return lectures;
}

export function cycleStatus(current: Lecture["status"]): Lecture["status"] {
  const order: Lecture["status"][] = ["pending", "present", "absent", "cancelled"];
  const idx = order.indexOf(current);
  return order[(idx + 1) % order.length];
}
