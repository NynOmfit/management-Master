"use server";

import { toDbDate } from "@/lib/dates";
import { computeRemaining } from "@/lib/money";
import { moneyCreateSchema, moneyUpdateSchema, parseForm, type FormState } from "@/lib/validation";
import { requireAdmin } from "../auth";
import { db, isUniqueViolation } from "../db";
import { failure, safely, success } from "./helpers";
import { findActiveStaff } from "../lookups";

export async function createMoneyAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  return safely(async () => {
    const parsed = parseForm(moneyCreateSchema, formData);
    if (!parsed.success) return parsed.state;
    const { userId, amountGiven, amountSpent, reason, date, time, notes, requestId } = parsed.data;
    if (!(await findActiveStaff(userId))) return failure("err.user", "userId");

    // The remaining amount is always calculated here, never taken from the browser.
    const balance = computeRemaining(amountGiven, amountSpent);
    if (!balance.ok) return failure(balance.error === "spent_more_than_given" ? "err.spentMore" : "err.amount", "amountSpent");

    try {
      await db.moneyTransaction.create({
        data: {
          userId,
          amountGiven,
          amountSpent,
          remainingAmount: balance.remaining,
          reason,
          date: toDbDate(date),
          time,
          notes,
          createdById: admin.id,
          requestId,
        },
      });
    } catch (error) {
      if (!isUniqueViolation(error, "requestId")) throw error; // double submit: already saved
    }
    return success("common.saved");
  });
}

/** Update how much was spent from an earlier amount (spending usually happens later). */
export async function updateMoneyAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  return safely(async () => {
    const parsed = parseForm(moneyUpdateSchema, formData);
    if (!parsed.success) return parsed.state;
    const { id, amountSpent, notes } = parsed.data;
    const record = await db.moneyTransaction.findUnique({ where: { id }, select: { amountGiven: true } });
    if (!record) return failure("err.notFound");
    const balance = computeRemaining(record.amountGiven, amountSpent);
    if (!balance.ok) return failure("err.spentMore", "amountSpent");
    await db.moneyTransaction.update({
      where: { id },
      data: { amountSpent, remainingAmount: balance.remaining, notes },
    });
    return success("common.saved");
  });
}
