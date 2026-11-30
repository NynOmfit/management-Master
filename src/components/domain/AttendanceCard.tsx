"use client";

import { CalendarCheck2, CheckCircle2, Hand, Loader2, Palmtree, XCircle } from "lucide-react";
import { useState, useTransition } from "react";
import { useI18n } from "@/components/I18nProvider";
import { markPresentAction } from "@/server/actions/attendance";

/** The most important thing on the staff home screen: one big "Mark Present" button. */
export function AttendanceCard({
  today,
  record,
  onLeave,
}: {
  today: string;
  record: { status: "PRESENT" | "ABSENT"; markedAt: string } | null;
  onLeave: boolean;
}) {
  const { t, f } = useI18n();
  const [currentRecord, setCurrentRecord] = useState(record);
  const [isPending, startTransition] = useTransition();

  const handleMarkPresent = () => {
    const prev = currentRecord;
    // Optimistic UI: immediately show present
    setCurrentRecord({ status: "PRESENT", markedAt: new Date().toISOString() });
    startTransition(async () => {
      const res = await markPresentAction({ ok: false }, new FormData());
      if (!res.ok) {
        setCurrentRecord(prev);
      }
    });
  };

  let body: React.ReactNode;
  if (currentRecord?.status === "PRESENT") {
    body = (
      <div
        role="status"
        data-testid="attendance-done"
        className="flex items-center gap-3 rounded-xl bg-forest-tint px-4 py-4 text-forest transition-all duration-200 animate-fade-in"
      >
        <CheckCircle2 size={40} aria-hidden className="shrink-0 text-forest" />
        <div>
          <p className="text-xl font-bold">{t("home.presentDone")}</p>
          <p className="text-lg">{t("home.presentAt", { time: f.clock(new Date(currentRecord.markedAt)) })}</p>
        </div>
      </div>
    );
  } else if (currentRecord?.status === "ABSENT") {
    body = (
      <div className="flex items-center gap-3 rounded-xl bg-rust-tint px-4 py-4 text-rust animate-fade-in">
        <XCircle size={36} aria-hidden className="shrink-0" />
        <p className="text-lg font-semibold">{t("home.markedAbsent")}</p>
      </div>
    );
  } else {
    body = (
      <>
        {onLeave && (
          <p className="mb-3 flex items-center gap-2 rounded-xl bg-olive-tint px-4 py-3 text-lg font-semibold text-olive">
            <Palmtree size={24} aria-hidden /> {t("home.onLeave")}
          </p>
        )}
        <button
          type="button"
          onClick={handleMarkPresent}
          disabled={isPending}
          data-testid="mark-present"
          className="inline-flex min-h-20 w-full select-none items-center justify-center gap-3 rounded-2xl bg-terracotta px-6 py-4 text-2xl font-semibold text-linen shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:bg-terracotta-dark hover:shadow-lift active:scale-[0.98] active:translate-y-0 disabled:opacity-60"
        >
          {isPending ? <Loader2 className="animate-spin" size={30} aria-hidden /> : <Hand size={30} aria-hidden />}
          <span>{isPending ? t("common.saving") : t("home.markPresent")}</span>
        </button>
      </>
    );
  }

  return (
    <section className="rounded-2xl border border-terracotta/35 bg-[#FCF5EC] p-4 shadow-lift sm:p-5" aria-labelledby="att-title">
      <header className="mb-3 flex items-center justify-between gap-2">
        <h2 id="att-title" className="flex items-center gap-2.5 text-2xl">
          <CalendarCheck2 className="text-brass" aria-hidden /> {t("home.attendance")}
        </h2>
        <span className="text-base font-semibold text-bark">{f.longDate(today)}</span>
      </header>
      {body}
    </section>
  );
}
