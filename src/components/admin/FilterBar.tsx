import { Filter } from "lucide-react";
import Link from "next/link";
import type { TFunction } from "@/i18n";

/** A plain GET form (works without JavaScript): staff member + date range. */
export function FilterBar({
  t,
  staff,
  values,
  basePath,
  showDates = true,
  extra,
}: {
  t: TFunction;
  staff: { id: string; name: string }[];
  values: { userId?: string; from?: string; to?: string };
  basePath: string;
  showDates?: boolean;
  extra?: React.ReactNode;
}) {
  return (
    <form method="get" action={basePath} className="rounded-2xl border border-sand bg-linen p-4 shadow-card" aria-label={t("common.show")}>
      <div className={`grid gap-3 ${showDates ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"}`}>
        <label className="block">
          <span className="label">{t("common.user")}</span>
          <select name="user" defaultValue={values.userId ?? ""} className="input">
            <option value="">{t("dash.allStaff")}</option>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        {showDates && (
          <>
            <label className="block">
              <span className="label">{t("common.from")}</span>
              <input type="date" name="from" defaultValue={values.from} className="input" />
            </label>
            <label className="block">
              <span className="label">{t("common.to")}</span>
              <input type="date" name="to" defaultValue={values.to} className="input" />
            </label>
          </>
        )}
        {extra}
        <div className="flex items-end gap-2">
          <button type="submit" className="inline-flex min-h-[3.25rem] flex-1 items-center justify-center gap-2 rounded-xl bg-forest px-4 text-lg font-semibold text-linen hover:bg-forest-dark">
            <Filter size={20} aria-hidden /> {t("common.show")}
          </button>
          <Link href={basePath} className="inline-flex min-h-[3.25rem] items-center rounded-xl px-3 text-base font-semibold text-bark hover:bg-sand/50">
            {t("common.clear")}
          </Link>
        </div>
      </div>
    </form>
  );
}
