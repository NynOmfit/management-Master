"use server";

import { toDbDate } from "@/lib/dates";
import { parseForm, taskSchema, taskStatusSchema, taskUpdateSchema, type FormState } from "@/lib/validation";
import { requireAdmin, requireUser } from "../auth";
import { db, isUniqueViolation } from "../db";
import { findActiveStaff } from "../lookups";
import { autoTranslateTaskFields, type TaskTranslationInput } from "../translate";
import { failure, safely, success } from "./helpers";

export async function translateTaskAction(input: TaskTranslationInput) {
  await requireAdmin();
  return autoTranslateTaskFields(input);
}

export async function createTaskAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  return safely(async () => {
    const parsed = parseForm(taskSchema, formData);
    if (!parsed.success) return parsed.state;
    const { assignedUserId, targetDate, requestId } = parsed.data;
    if (!(await findActiveStaff(assignedUserId))) return failure("err.user", "assignedUserId");

    const translated = await autoTranslateTaskFields({
      title: parsed.data.title,
      description: parsed.data.description,
      titleEn: parsed.data.titleEn,
      descriptionEn: parsed.data.descriptionEn,
      titleMr: parsed.data.titleMr,
      descriptionMr: parsed.data.descriptionMr,
      titleHi: parsed.data.titleHi,
      descriptionHi: parsed.data.descriptionHi,
    });

    try {
      await db.task.create({
        data: {
          title: translated.title,
          description: translated.description,
          titleEn: translated.titleEn,
          descriptionEn: translated.descriptionEn,
          titleMr: translated.titleMr,
          descriptionMr: translated.descriptionMr,
          titleHi: translated.titleHi,
          descriptionHi: translated.descriptionHi,
          assignedUserId,
          targetDate: toDbDate(targetDate),
          createdById: admin.id,
          requestId,
        },
      });
    } catch (error) {
      // Same form sent twice (double tap / slow network): the first one already saved it.
      if (!isUniqueViolation(error, "requestId")) throw error;
    }
    return success("tasks.created");
  });
}

export async function updateTaskAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  return safely(async () => {
    const parsed = parseForm(taskUpdateSchema, formData);
    if (!parsed.success) return parsed.state;
    const { id, assignedUserId, targetDate, status } = parsed.data;
    if (!(await findActiveStaff(assignedUserId))) return failure("err.user", "assignedUserId");

    const translated = await autoTranslateTaskFields({
      title: parsed.data.title,
      description: parsed.data.description,
      titleEn: parsed.data.titleEn,
      descriptionEn: parsed.data.descriptionEn,
      titleMr: parsed.data.titleMr,
      descriptionMr: parsed.data.descriptionMr,
      titleHi: parsed.data.titleHi,
      descriptionHi: parsed.data.descriptionHi,
    });

    const result = await db.task.updateMany({
      where: { id },
      data: {
        title: translated.title,
        description: translated.description,
        titleEn: translated.titleEn,
        descriptionEn: translated.descriptionEn,
        titleMr: translated.titleMr,
        descriptionMr: translated.descriptionMr,
        titleHi: translated.titleHi,
        descriptionHi: translated.descriptionHi,
        assignedUserId,
        targetDate: toDbDate(targetDate),
        status,
      },
    });
    if (result.count === 0) return failure("err.notFound");
    return success("common.saved");
  });
}

/**
 * Change a task's status. Staff can only change tasks given to them;
 * the ownership check is part of the database query itself.
 */
export async function setTaskStatusAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  return safely(async () => {
    const parsed = parseForm(taskStatusSchema, formData);
    if (!parsed.success) return failure("err.saveFailed");
    const { taskId, status } = parsed.data;
    const where = user.role === "ADMIN" ? { id: taskId } : { id: taskId, assignedUserId: user.id };
    const result = await db.task.updateMany({ where, data: { status } });
    if (result.count === 0) return failure("err.notFound");
    return success("tasks.updated");
  });
}
