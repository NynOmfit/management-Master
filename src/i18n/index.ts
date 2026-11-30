// Translation system: one typed dictionary per language, one `t()` function.
import { en, type MessageKey, type Messages } from "./en";
import { hi } from "./hi";
import { mr } from "./mr";

export type { MessageKey, Messages };

export const LANGUAGES = ["mr", "hi", "en"] as const;
export type Lang = (typeof LANGUAGES)[number];
export const DEFAULT_LANG: Lang = "mr";
export const LANG_COOKIE = "mm_lang";

/** How each language names itself in the switcher. */
export const LANGUAGE_NAMES: Record<Lang, string> = { mr: "मराठी", hi: "हिंदी", en: "English" };

const DICTIONARIES: Record<Lang, Messages> = { mr, hi, en };

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && (LANGUAGES as readonly string[]).includes(value);
}

export function getMessages(lang: Lang): Messages {
  return DICTIONARIES[lang];
}

export type Vars = Record<string, string | number>;
export type TFunction = (key: MessageKey, vars?: Vars) => string;

export function createT(messages: Messages): TFunction {
  return (key, vars) => {
    let text = messages[key] ?? en[key] ?? key;
    if (vars) {
      for (const [name, value] of Object.entries(vars)) {
        text = text.replaceAll(`{${name}}`, String(value));
      }
    }
    return text;
  };
}

export function isMessageKey(value: unknown): value is MessageKey {
  return typeof value === "string" && value in en;
}
