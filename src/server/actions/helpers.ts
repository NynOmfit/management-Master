import "server-only";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import type { MessageKey } from "@/i18n/en";
import type { FormState } from "@/lib/validation";

/** Run a save; turn any unexpected failure into the simple "could not save" message. */
export async function safely(fn: () => Promise<FormState>): Promise<FormState> {
  try {
    return await fn();
  } catch (error) {
    unstable_rethrow(error); // let Next.js redirects pass through
    console.error("[action failed]", error);
    return { ok: false, message: "err.saveFailed" };
  }
}

export function success(message: MessageKey): FormState {
  revalidatePath("/", "layout");
  return { ok: true, message, done: Date.now() };
}

export function failure(message: MessageKey, field?: string): FormState {
  return field
    ? { ok: false, message: "err.checkForm", fieldErrors: { [field]: message } }
    : { ok: false, message };
}
