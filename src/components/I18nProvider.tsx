"use client";

import { createContext, useContext, useMemo } from "react";
import { createT, type Lang, type Messages, type TFunction } from "@/i18n";
import { createFormatters, type Formatters } from "@/lib/format";

type I18nValue = { lang: Lang; t: TFunction; f: Formatters };
const I18nContext = createContext<I18nValue | null>(null);

/** Gives client components the current language's text (only that language is sent). */
export function I18nProvider({ lang, messages, children }: { lang: Lang; messages: Messages; children: React.ReactNode }) {
  const value = useMemo(() => {
    const t = createT(messages);
    return { lang, t, f: createFormatters(lang, t) };
  }, [lang, messages]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside I18nProvider");
  return value;
}
