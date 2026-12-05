import { roadmap } from "./roadmap";

export const storageKey = "lock-in:progress";
export const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

const dayLength = 86_400_000;
const manilaOffset = 8 * 60 * 60 * 1000;
const manilaDate = new Intl.DateTimeFormat("en", {
  timeZone: "Asia/Manila",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export type Progress = {
  version: 1;
  phase: number;
  enrolled: boolean;
  skipped: boolean;
  days: Record<string, "milestone" | "phase-advance" | "check-in">;
};

export const initialProgress: Progress = {
  version: 1,
  phase: 0,
  enrolled: false,
  skipped: false,
  days: {},
};

export type SavedProgress = { current: Progress; previous: Progress | null };
export const initialSave: SavedProgress = { current: initialProgress, previous: null };

type Action = "enroll" | "check-in" | "advance" | "skip";

export function calendarDay(date: Date) {
  const parts = manilaDate.formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  return `${year}-${month}-${day}`;
}

export function nextManilaMidnight(day: string) {
  return Date.parse(day) + dayLength - manilaOffset;
}

export function weekOf(day: string) {
  const date = new Date(day);
  const daysSinceMonday = (date.getUTCDay() + 6) % weekdays.length;
  const monday = date.getTime() - daysSinceMonday * dayLength;
  return weekdays.map((_, index) => new Date(monday + index * dayLength).toISOString().slice(0, 10));
}

export function hasDailyProgress(days: Progress["days"], day: string) {
  // Older saves used "milestone" for both enrollment and phase advancement.
  return days[day] === "check-in" || days[day] === "phase-advance";
}

export function missedDays(progress: Progress, today: string) {
  if (!today || hasDailyProgress(progress.days, today)) return 0;
  const cutoff = new Date(Date.parse(today) - dayLength).toISOString().slice(0, 10);
  if (hasDailyProgress(progress.days, cutoff)) return 0;

  const pastDays = Object.keys(progress.days).filter((day) => day < cutoff && hasDailyProgress(progress.days, day)).sort();
  if (pastDays.length === 0) return 0;

  // Date-only strings parse as UTC, so daylight saving changes don't affect the count.
  const elapsedDays = (Date.parse(today) - Date.parse(pastDays[0])) / dayLength;
  return elapsedDays - pastDays.length;
}

function isCalendarDay(day: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(day);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day;
}

function decodeSnapshot(input: unknown): Progress {
  const value = input as Partial<Progress> | null;
  if (
    !value || value.version !== 1 ||
    typeof value.phase !== "number" || !Number.isInteger(value.phase) || value.phase < 0 || value.phase > roadmap.length ||
    typeof value.enrolled !== "boolean" || (value.enrolled && roadmap[value.phase]?.kind !== "track") ||
    typeof value.skipped !== "boolean" || (value.skipped && value.phase <= roadmap.findIndex((phase) => phase.optional)) ||
    !value.days || typeof value.days !== "object" || Array.isArray(value.days) ||
    Object.entries(value.days).some(([day, kind]) =>
      !isCalendarDay(day) ||
      (kind !== "milestone" && kind !== "phase-advance" && kind !== "check-in"),
    )
  ) throw new Error("Invalid LOCK IN progress");

  return { version: 1, phase: value.phase, enrolled: value.enrolled, skipped: value.skipped, days: value.days };
}

export function decodeProgress(raw: string | null): SavedProgress {
  if (raw === null) return initialSave;
  const value = JSON.parse(raw);
  const current = decodeSnapshot(value);
  try {
    return { current, previous: value.previous ? decodeSnapshot(value.previous) : null };
  } catch {
    return { current, previous: null };
  }
}

export function recordAction(progress: Progress, action: Action, today: string): Progress {
  const phase = roadmap[progress.phase];
  if (!phase) return progress;

  const canCheckIn = phase.kind !== "track" || progress.enrolled;
  const checkedIn = progress.days[today] === "check-in";

  switch (action) {
    case "enroll":
      return phase.kind === "track" && !progress.enrolled ? { ...progress, enrolled: true } : progress;
    case "check-in":
      if (!canCheckIn || checkedIn) return progress;
      return { ...progress, days: { ...progress.days, [today]: "check-in" } };
    case "advance": {
      if (!canCheckIn || (phase.kind === "track" && !checkedIn)) return progress;
      const days = checkedIn ? progress.days : { ...progress.days, [today]: "phase-advance" as const };
      return { ...progress, phase: progress.phase + 1, enrolled: false, days };
    }
    case "skip":
      return phase.optional ? { ...progress, phase: progress.phase + 1, enrolled: false, skipped: true } : progress;
  }
}
