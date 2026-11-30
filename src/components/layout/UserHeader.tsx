import { LogOut } from "lucide-react";
import type { Lang } from "@/i18n";
import { logoutAction } from "@/server/actions/auth";
import { Leaf } from "../ui/Card";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function BrandMark({ tagline }: { tagline?: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="text-olive" aria-hidden>
        <Leaf size={34} />
      </span>
      <div className="leading-tight">
        <div className="font-serif text-2xl font-bold text-forest" lang="en">
          Management Master
        </div>
        {tagline && <div className="text-sm text-bark">{tagline}</div>}
      </div>
    </div>
  );
}

/** Top of every staff screen: brand, greeting, optional logout. Language switcher is in More. */
export function UserHeader({
  greeting,
  logoutLabel,
}: {
  name?: string;
  greeting: string;
  lang?: Lang;
  langLabel?: string;
  logoutLabel?: string;
}) {
  return (
    <header className="border-b border-sand bg-linen/80">
      <div className="mx-auto flex max-w-2xl flex-col gap-3 px-4 pb-3 pt-4">
        <div className="flex items-center justify-between gap-3">
          <BrandMark />
          {logoutLabel && (
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-base font-semibold text-bark hover:bg-sand/50"
              >
                <LogOut size={20} aria-hidden /> <span className="sr-only sm:not-sr-only">{logoutLabel}</span>
              </button>
            </form>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xl font-semibold text-walnut">{greeting}</p>
        </div>
      </div>
      <div className="rule" />
    </header>
  );
}
