// Small business rules shared by the server and the screens.
import { daysBetween } from "./dates";

/** Minutes from start to end on the same day ("HH:mm"). Null when end is not after start. */
export function minutesBetween(start: string, end: string): number | null {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const minutes = eh * 60 + em - (sh * 60 + sm);
  return minutes > 0 ? minutes : null;
}

/** 150 → { hours: 2, minutes: 30 } */
export function splitMinutes(total: number): { hours: number; minutes: number } {
  return { hours: Math.floor(total / 60), minutes: total % 60 };
}

/** Days before the target date when we start gently reminding. */
export const NEAR_TARGET_DAYS = 2;

export type TargetState = "done" | "passed" | "today" | "near" | "later";

export function targetState(targetDate: string, today: string, status: string): TargetState {
  if (status === "COMPLETED") return "done";
  const days = daysBetween(today, targetDate);
  if (days < 0) return "passed";
  if (days === 0) return "today";
  if (days <= NEAR_TARGET_DAYS) return "near";
  return "later";
}

/** Indian mobile number: keep the last 10 digits of what was typed. */
export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export function isValidPhone(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone);
}
