"use client";

import { ArrowDown, ArrowRight, Pencil, User } from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/components/I18nProvider";

type Totals = { given: number; spent: number; remaining: number };

/** Money Given → Money Spent → Money Remaining, as three large steps. */
export function MoneyFlow({ totals, title, stacked = false }: { totals: Totals; title?: string; stacked?: boolean }) {
  const { t, f } = useI18n();
  const steps = [
    { label: t("money.given"), value: totals.given, cls: "text-forest", testid: "money-given" },
    { label: t("money.spent"), value: totals.spent, cls: "text-clay", testid: "money-spent" },
    { label: t("money.remaining"), value: totals.remaining, cls: "text-terracotta-dark", testid: "money-remaining" },
  ];
  return (
    <div>
      {title && <p className="mb-2 text-base font-semibold text-bark">{title}</p>}
      <ol className={`flex flex-col items-stretch gap-1 ${stacked ? "" : "sm:flex-row sm:items-center"}`}>
        {steps.map((s, i) => (
          <li key={s.label} className="contents">
            <div
              className={`flex flex-1 items-center justify-between rounded-xl border px-4 py-3 ${stacked ? "" : "sm:flex-col sm:items-start"} ${
                i === 2 ? "border-terracotta/40 bg-terracotta-tint/60" : "border-sand bg-parchment/60"
              }`}
            >
              <span className="text-base font-semibold text-bark">{s.label}</span>
              <span data-testid={s.testid} className={`text-2xl font-bold tabular-nums ${s.cls}`}>
                {f.inr(s.value)}
              </span>
            </div>
            {i < 2 && (
              <span aria-hidden className="flex justify-center text-brass">
                <ArrowDown size={20} className={stacked ? "" : "sm:hidden"} />
                {!stacked && <ArrowRight size={20} className="hidden sm:block" />}
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

export type MoneyRow = {
  id: string;
  userName?: string;
  amountGiven: number;
  amountSpent: number;
  remainingAmount: number;
  reason: string;
  date: string;
  time: string;
  notes: string | null;
};

export function MoneyCard({ row, editHref }: { row: MoneyRow; editHref?: string }) {
  const { t, f } = useI18n();
  return (
    <article data-testid="money-card" className="rounded-2xl border border-sand bg-linen p-4 shadow-card">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-sans text-xl font-bold text-walnut">{row.reason}</h3>
        <span className="text-base text-bark">
          {f.date(row.date)} · {f.time(row.time)}
        </span>
      </div>
      {row.userName && (
        <p className="mt-1 flex items-center gap-2 text-base text-bark">
          <User size={18} aria-hidden /> {row.userName}
        </p>
      )}
      <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-parchment/70 px-2 py-2">
          <dt className="text-sm font-semibold text-bark">{t("money.givenShort")}</dt>
          <dd className="text-lg font-bold tabular-nums text-forest">{f.inr(row.amountGiven)}</dd>
        </div>
        <div className="rounded-xl bg-parchment/70 px-2 py-2">
          <dt className="text-sm font-semibold text-bark">{t("money.spentShort")}</dt>
          <dd className="text-lg font-bold tabular-nums text-clay">{f.inr(row.amountSpent)}</dd>
        </div>
        <div className="rounded-xl bg-terracotta-tint/70 px-2 py-2">
          <dt className="text-sm font-semibold text-bark">{t("money.remainingShort")}</dt>
          <dd className="text-lg font-bold tabular-nums text-terracotta-dark">{f.inr(row.remainingAmount)}</dd>
        </div>
      </dl>
      {row.notes && <p className="mt-3 text-base text-bark">{row.notes}</p>}
      {editHref && (
        <div className="mt-2 flex justify-end">
          <Link href={editHref} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 font-semibold text-forest hover:bg-forest-tint">
            <Pencil size={18} aria-hidden /> {t("money.updateSpent")}
          </Link>
        </div>
      )}
    </article>
  );
}
