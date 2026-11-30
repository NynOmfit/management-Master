// Formatting for people: dates, times, rupees, hours — in the chosen language.
import type { Lang, TFunction } from "@/i18n";
import { formatDate, formatLongDate, formatTime, timeOfDayIST } from "./dates";
import { formatINR } from "./money";
import { splitMinutes } from "./rules";

export function createFormatters(lang: Lang, t: TFunction) {
  return {
    date: (value: string, withYear = false) => formatDate(value, lang, withYear),
    longDate: (value: string) => formatLongDate(value, lang),
    time: (value: string) => formatTime(value, lang),
    clock: (value: Date) => formatTime(timeOfDayIST(value), lang),
    inr: (paise: number) => formatINR(paise),
    duration: (minutes: number) => {
      const { hours, minutes: m } = splitMinutes(minutes);
      if (hours && m) return t("common.hoursMinutes", { h: hours, m });
      if (hours) return t("common.hours", { h: hours });
      return t("common.minutes", { m });
    },
  };
}

export type Formatters = ReturnType<typeof createFormatters>;
