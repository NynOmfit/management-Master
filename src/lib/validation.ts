// Input validation (Zod). Every error message is a translation key, so the
// person sees simple Marathi / Hindi / English text, never technical errors.
import { z } from "zod";
import type { MessageKey } from "@/i18n/en";
import { isValidDateString, isValidTimeString } from "./dates";
import { rupeesToPaise } from "./money";
import { isValidPhone, minutesBetween, normalizePhone } from "./rules";

const msg = (key: MessageKey) => ({ message: key });

const requiredText = (max: number) =>
  z
    .string(msg("err.required"))
    .trim()
    .min(1, msg("err.required"))
    .max(max, msg("err.tooLong"));

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, msg("err.tooLong"))
    .optional()
    .transform((v) => (v ? v : null));

const id = (key: MessageKey) => z.string(msg(key)).trim().min(1, msg(key)).max(64, msg(key));

export const phoneField = z
  .string(msg("err.phone"))
  .transform(normalizePhone)
  .refine(isValidPhone, msg("err.phone"));

export const dateField = z
  .string(msg("err.date"))
  .trim()
  .min(1, msg("err.required"))
  .refine(isValidDateString, msg("err.date"));

export const timeField = z
  .string(msg("err.time"))
  .trim()
  .min(1, msg("err.required"))
  .refine(isValidTimeString, msg("err.time"));

/** Rupees typed by a person → paise (integer). */
export const amountField = z
  .string(msg("err.amount"))
  .trim()
  .min(1, msg("err.required"))
  .transform((v, ctx) => {
    const paise = rupeesToPaise(v);
    if (paise === null) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "err.amount" });
      return z.NEVER;
    }
    return paise;
  });

const requestIdField = z.string().uuid().optional();
const langField = z.enum(["mr", "hi", "en"]);

export const pinRegex = /^\d{4}$/;

export const loginSchema = z.object({
  phone: phoneField,
  secret: z.string(msg("err.required")).min(1, msg("err.required")).max(200),
});

const secretFor = (role: "ADMIN" | "STAFF", secret: string, ctx: z.RefinementCtx) => {
  if (role === "STAFF" && !pinRegex.test(secret)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["secret"], message: "err.pin" });
  }
  if (role === "ADMIN" && (secret.length < 8 || secret.length > 200)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["secret"], message: "err.password" });
  }
};

export const userCreateSchema = z
  .object({
    name: requiredText(80),
    phone: phoneField,
    role: z.enum(["ADMIN", "STAFF"]).default("STAFF"),
    preferredLanguage: langField.default("mr"),
    secret: z.string(msg("err.required")).min(1, msg("err.required")),
  })
  .superRefine((v, ctx) => secretFor(v.role, v.secret, ctx));

export const userUpdateSchema = z
  .object({
    id: id("err.notFound"),
    name: requiredText(80),
    phone: phoneField,
    role: z.enum(["ADMIN", "STAFF"]),
    preferredLanguage: langField,
    active: z.enum(["on"]).optional().transform((v) => v === "on"),
    secret: z.string().optional().transform((v) => (v ? v : undefined)),
  })
  .superRefine((v, ctx) => {
    if (v.secret !== undefined) secretFor(v.role, v.secret, ctx);
  });

export const taskSchema = z
  .object({
    title: z.string().trim().max(200, msg("err.tooLong")).optional().transform((v) => v || ""),
    description: optionalText(2000),
    titleEn: z.string().trim().max(200, msg("err.tooLong")).optional().transform((v) => v || ""),
    descriptionEn: optionalText(2000),
    titleMr: z.string().trim().max(200, msg("err.tooLong")).optional().transform((v) => v || ""),
    descriptionMr: optionalText(2000),
    titleHi: z.string().trim().max(200, msg("err.tooLong")).optional().transform((v) => v || ""),
    descriptionHi: optionalText(2000),
    assignedUserId: id("err.user"),
    targetDate: dateField,
    requestId: requestIdField,
  })
  .refine((data) => Boolean(data.title || data.titleEn || data.titleMr || data.titleHi), {
    message: "err.required",
    path: ["titleEn"],
  });

export const taskUpdateSchema = z
  .object({
    id: id("err.notFound"),
    status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]),
    title: z.string().trim().max(200, msg("err.tooLong")).optional().transform((v) => v || ""),
    description: optionalText(2000),
    titleEn: z.string().trim().max(200, msg("err.tooLong")).optional().transform((v) => v || ""),
    descriptionEn: optionalText(2000),
    titleMr: z.string().trim().max(200, msg("err.tooLong")).optional().transform((v) => v || ""),
    descriptionMr: optionalText(2000),
    titleHi: z.string().trim().max(200, msg("err.tooLong")).optional().transform((v) => v || ""),
    descriptionHi: optionalText(2000),
    assignedUserId: id("err.user"),
    targetDate: dateField,
    requestId: requestIdField,
  })
  .refine((data) => Boolean(data.title || data.titleEn || data.titleMr || data.titleHi), {
    message: "err.required",
    path: ["titleEn"],
  });

export const taskStatusSchema = z.object({
  taskId: id("err.notFound"),
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]),
});

export const moneyCreateSchema = z
  .object({
    userId: id("err.user"),
    amountGiven: amountField,
    amountSpent: z
      .string()
      .optional()
      .transform((v) => (v && v.trim() ? v : "0"))
      .pipe(amountField),
    reason: requiredText(200),
    date: dateField,
    time: timeField,
    notes: optionalText(1000),
    requestId: requestIdField,
  })
  .superRefine((v, ctx) => {
    if (v.amountGiven <= 0) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["amountGiven"], message: "err.amountZero" });
    if (v.amountSpent > v.amountGiven)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["amountSpent"], message: "err.spentMore" });
  });

export const moneyUpdateSchema = z.object({
  id: id("err.notFound"),
  amountSpent: amountField,
  notes: optionalText(1000),
});

export const leaveSchema = z.object({
  leaveDate: dateField,
  reason: requiredText(300),
});

export const leaveDecisionSchema = z.object({
  id: id("err.notFound"),
  decision: z.enum(["APPROVED", "REJECTED"]),
});

export const overtimeSchema = z
  .object({
    userId: id("err.user"),
    date: dateField,
    startTime: timeField,
    endTime: timeField,
    reason: requiredText(300),
    notes: optionalText(1000),
    requestId: requestIdField,
  })
  .superRefine((v, ctx) => {
    if (minutesBetween(v.startTime, v.endTime) === null)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["endTime"], message: "err.endAfterStart" });
  });

export const attendanceCorrectionSchema = z.object({
  userId: id("err.user"),
  date: dateField,
  status: z.enum(["PRESENT", "ABSENT"]),
});

// ---------- helpers for forms ----------

export type FieldErrors = Partial<Record<string, MessageKey>>;

export type FormState = {
  ok: boolean;
  message?: MessageKey;
  fieldErrors?: FieldErrors;
  /** Changes on every successful save so forms can reset themselves. */
  done?: number;
};

export const initialFormState: FormState = { ok: false };

export function formDataToObject(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$")) out[key] = value;
  }
  return out;
}

/** Validate form data. On failure returns a FormState with one message per field. */
export function parseForm<T extends z.ZodTypeAny>(
  schema: T,
  formData: FormData,
): { success: true; data: z.output<T> } | { success: false; state: FormState } {
  const result = schema.safeParse(formDataToObject(formData));
  if (result.success) return { success: true, data: result.data };
  const fieldErrors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!fieldErrors[field]) fieldErrors[field] = toMessageKey(issue.message);
  }
  return { success: false, state: { ok: false, message: "err.checkForm", fieldErrors } };
}

function toMessageKey(value: string): MessageKey {
  return (value.startsWith("err.") ? value : "err.required") as MessageKey;
}
