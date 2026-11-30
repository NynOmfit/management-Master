"use server";

import { parseForm, userCreateSchema, userUpdateSchema, type FormState } from "@/lib/validation";
import { deleteSessionsFor, hashSecret, requireAdmin } from "../auth";
import { db, isUniqueViolation } from "../db";
import { failure, safely, success } from "./helpers";

export async function createUserAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  return safely(async () => {
    const parsed = parseForm(userCreateSchema, formData);
    if (!parsed.success) return parsed.state;
    const { name, phone, role, preferredLanguage, secret } = parsed.data;
    try {
      await db.user.create({
        data: { name, phone, role, preferredLanguage, secretHash: await hashSecret(secret) },
      });
    } catch (error) {
      if (isUniqueViolation(error, "phone")) return failure("err.phoneTaken", "phone");
      throw error;
    }
    return success("users.created");
  });
}

export async function updateUserAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  return safely(async () => {
    const parsed = parseForm(userUpdateSchema, formData);
    if (!parsed.success) return parsed.state;
    const { id, name, phone, role, preferredLanguage, active, secret } = parsed.data;
    if (id === admin.id && (!active || role !== "ADMIN")) return failure("err.selfDeactivate");
    try {
      const result = await db.user.updateMany({
        where: { id },
        data: {
          name,
          phone,
          role,
          preferredLanguage,
          active,
          ...(secret ? { secretHash: await hashSecret(secret), failedLogins: 0, lockedUntil: null } : {}),
        },
      });
      if (result.count === 0) return failure("err.notFound");
    } catch (error) {
      if (isUniqueViolation(error, "phone")) return failure("err.phoneTaken", "phone");
      throw error;
    }
    // A turned-off account or a new PIN logs the person out everywhere.
    if (!active || secret) await deleteSessionsFor(id);
    return success("users.updated");
  });
}
