"use server";

import { redirect } from "next/navigation";
import { isLang } from "@/i18n";
import { loginSchema, parseForm, type FormState } from "@/lib/validation";
import { endSession, getCurrentUser, homePathFor, startSession, verifyLogin } from "../auth";
import { db } from "../db";
import { setLangCookie } from "../i18n";

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const isAdminForm = formData.get("mode") === "admin";
  const parsed = parseForm(loginSchema, formData);
  if (!parsed.success) return parsed.state;

  const result = await verifyLogin(parsed.data.phone, parsed.data.secret);
  if (!result.ok) {
    if (result.reason === "locked") return { ok: false, message: "login.locked" };
    return { ok: false, message: isAdminForm ? "login.wrongPassword" : "login.wrong" };
  }

  await startSession(result.user.id);
  await setLangCookie(result.user.preferredLanguage);
  redirect(homePathFor(result.user));
}

export async function logoutAction(): Promise<void> {
  await endSession();
  redirect("/login");
}

/** Change the language everywhere; remember it on the profile when logged in. */
export async function setLanguageAction(formData: FormData): Promise<void> {
  const lang = formData.get("lang");
  if (!isLang(lang)) return;
  await setLangCookie(lang);
  const user = await getCurrentUser();
  if (user) await db.user.update({ where: { id: user.id }, data: { preferredLanguage: lang } });
}
