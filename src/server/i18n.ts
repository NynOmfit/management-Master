import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { createT, DEFAULT_LANG, getMessages, isLang, LANG_COOKIE, type Lang } from "@/i18n";
import { createFormatters } from "@/lib/format";
import { getCurrentUser } from "./auth";

/** Language for this request: chosen in the switcher → saved on the profile → Marathi. */
export const getLang = cache(async (): Promise<Lang> => {
  const store = await cookies();
  const fromCookie = store.get(LANG_COOKIE)?.value;
  if (isLang(fromCookie)) return fromCookie;
  const user = await getCurrentUser();
  return user?.preferredLanguage ?? DEFAULT_LANG;
});

export async function getT() {
  const lang = await getLang();
  const t = createT(getMessages(lang));
  return { lang, t, f: createFormatters(lang, t) };
}

export async function setLangCookie(lang: Lang) {
  const store = await cookies();
  store.set(LANG_COOKIE, lang, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
}
