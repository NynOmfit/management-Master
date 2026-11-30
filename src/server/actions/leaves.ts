"use server";

import { todayIST, toDbDate } from "@/lib/dates";
import { leaveDecisionSchema, leaveSchema, parseForm, type FormState } from "@/lib/validation";
import { requireAdmin, requireStaff } from "../auth";
import { db, isUniqueViolation } from "../db";
import { failure, safely, success } from "./helpers";

/** Staff: ask for leave on one date. The person is always the logged-in user. */
export async function applyLeaveAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireStaff();
  return safely(async () => {
    const parsed = parseForm(leaveSchema, formData);
    if (!parsed.success) return parsed.state;
    const { leaveDate, reason } = parsed.data;
    if (leaveDate < todayIST()) return failure("err.pastDate", "leaveDate");
    try {
      await db.leave.create({ data: { userId: user.id, leaveDate: toDbDate(leaveDate), reason } });
    } catch (error) {
      if (isUniqueViolation(error)) return failure("err.leaveExists", "leaveDate");
      throw error;
    }
    return success("leave.sent");
  });
}

/** Manager: approve or reject a request that is still pending. */
export async function decideLeaveAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  return safely(async () => {
    const parsed = parseForm(leaveDecisionSchema, formData);
    if (!parsed.success) return failure("err.saveFailed");
    const { id, decision } = parsed.data;
    const result = await db.leave.updateMany({
      where: { id, status: "PENDING" },
      data: { status: decision, approvedById: admin.id, approvedAt: new Date() },
    });
    if (result.count === 0) return failure("err.alreadyDecided");
    return success("leave.decided");
  });
}
