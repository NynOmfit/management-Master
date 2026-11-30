"use server";

import { toDbDate } from "@/lib/dates";
import { minutesBetween } from "@/lib/rules";
import { overtimeSchema, parseForm, type FormState } from "@/lib/validation";
import { requireAdmin } from "../auth";
import { db, isUniqueViolation } from "../db";
import { failure, safely, success } from "./helpers";
import { findActiveStaff } from "../lookups";

export async function createOvertimeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  return safely(async () => {
    const parsed = parseForm(overtimeSchema, formData);
    if (!parsed.success) return parsed.state;
    const { userId, date, startTime, endTime, reason, notes, requestId } = parsed.data;
    if (!(await findActiveStaff(userId))) return failure("err.user", "userId");
    const totalMinutes = minutesBetween(startTime, endTime);
    if (totalMinutes === null) return failure("err.endAfterStart", "endTime");
    try {
      await db.overtime.create({
        data: { userId, date: toDbDate(date), startTime, endTime, totalMinutes, reason, notes, createdById: admin.id, requestId },
      });
    } catch (error) {
      if (!isUniqueViolation(error, "requestId")) throw error;
    }
    return success("ot.saved");
  });
}
