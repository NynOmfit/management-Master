"use server";

import { todayIST, toDbDate } from "@/lib/dates";
import { attendanceCorrectionSchema, parseForm, type FormState } from "@/lib/validation";
import { requireAdmin, requireStaff } from "../auth";
import { db, isUniqueViolation } from "../db";
import { failure, safely, success } from "./helpers";
import { findActiveStaff } from "../lookups";

/** Staff: mark myself present for today (IST). Only once per day. */
export async function markPresentAction(_prev: FormState, _formData: FormData): Promise<FormState> {
  const user = await requireStaff();
  return safely(async () => {
    const date = toDbDate(todayIST());
    try {
      await db.attendance.create({ data: { userId: user.id, date, status: "PRESENT", markedById: user.id } });
    } catch (error) {
      // The database allows one record per person per day; a second tap lands here.
      if (isUniqueViolation(error)) return success("home.alreadyPresent");
      throw error;
    }
    return success("home.markedNow");
  });
}

/** Manager: correct anyone's attendance for today or an earlier day. */
export async function correctAttendanceAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  return safely(async () => {
    const parsed = parseForm(attendanceCorrectionSchema, formData);
    if (!parsed.success) return failure("err.saveFailed");
    const { userId, date, status } = parsed.data;
    if (date > todayIST()) return failure("err.futureDate");
    if (!(await findActiveStaff(userId))) return failure("err.user");
    const day = toDbDate(date);
    await db.attendance.upsert({
      where: { userId_date: { userId, date: day } },
      create: { userId, date: day, status, markedById: admin.id },
      update: { status, markedById: admin.id, markedAt: new Date() },
    });
    return success("att.corrected");
  });
}
