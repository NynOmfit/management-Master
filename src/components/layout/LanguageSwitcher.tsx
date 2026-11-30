import { LANGUAGE_NAMES, LANGUAGES, type Lang } from "@/i18n";
import { setLanguageAction } from "@/server/actions/auth";

/**
 * मराठी | हिंदी | English — three plain buttons. Works even before the page's JavaScript loads.
 */
export function LanguageSwitcher({ current, label, large = false }: { current: Lang; label: string; large?: boolean }) {
  return (
    <form action={setLanguageAction} aria-label={label} className="flex">
      <div role="group" aria-label={label} className="inline-flex overflow-hidden rounded-xl border-2 border-sand-deep bg-linen">
        {LANGUAGES.map((lang, i) => {
          const active = lang === current;
          return (
            <button
              key={lang}
              type="submit"
              name="lang"
              value={lang}
              lang={lang}
              aria-pressed={active}
              className={[
                large ? "min-h-14 px-5 text-lg" : "min-h-11 px-3 text-base",
                "font-semibold transition-colors",
                i > 0 ? "border-l-2 border-sand-deep" : "",
                active ? "bg-forest text-linen" : "text-walnut hover:bg-forest-tint",
              ].join(" ")}
            >
              {LANGUAGE_NAMES[lang]}
            </button>
          );
        })}
      </div>
    </form>
  );
}
