"use client";

import { CalendarDays, Check, Clock, Timer, User, X } from "lucide-react";
import { useI18n } from "@/components/I18nProvider";
import { ActionForm, SubmitButton } from "@/components/forms/ActionForm";
import { leaveTone, StatusBadge } from "@/components/ui/StatusBadge";
import { decideLeaveAction } from "@/server/actions/leaves";

export type LeaveRow = { id: string; leaveDate: string; reason: string; status: "PENDING" | "APPROVED" | "REJECTED"; userName?: string };

export function LeaveCard({ leave, canDecide = false }: { leave: LeaveRow; canDecide?: boolean }) {
  const { t, f } = useI18n();
  return (
    <article data-testid="leave-card" className="rounded-2xl border border-sand bg-linen p-4 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-xl font-bold text-walnut">
          <CalendarDays size={22} className="text-brass" aria-hidden /> {f.longDate(leave.leaveDate)}
        </p>
        <StatusBadge tone={leaveTone(leave.status)}>{t(`leave.status.${leave.status}`)}</StatusBadge>
      </div>
      {leave.userName && (
        <p className="mt-1 flex items-center gap-2 text-base text-bark">
          <User size={18} aria-hidden /> {leave.userName}
        </p>
      )}
      <p className="mt-2 text-lg text-walnut">{leave.reason}</p>
      {canDecide && leave.status === "PENDING" && (
        <ActionForm action={decideLeaveAction} resetOnSuccess={false} className="mt-3 !space-y-3">
          <input type="hidden" name="id" value={leave.id} />
          <div className="grid grid-cols-2 gap-2">
            <SubmitButton name="decision" value="APPROVED" label={t("leave.approve")} icon={<Check size={20} aria-hidden />} />
            <SubmitButton name="decision" value="REJECTED" label={t("leave.reject")} variant="danger" icon={<X size={20} aria-hidden />} />
          </div>
        </ActionForm>
      )}
    </article>
  );
}

export type OvertimeRow = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  totalMinutes: number;
  reason: string;
  notes: string | null;
  userName?: string;
};

export function OvertimeCard({ row }: { row: OvertimeRow }) {
  const { t, f } = useI18n();
  return (
    <article data-testid="overtime-card" className="rounded-2xl border border-sand bg-linen p-4 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-xl font-bold text-walnut">
          <CalendarDays size={22} className="text-brass" aria-hidden /> {f.date(row.date)}
        </p>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-olive-tint px-3 py-1 text-lg font-bold text-olive">
          <Timer size={18} aria-hidden /> {f.duration(row.totalMinutes)}
        </span>
      </div>
      {row.userName && (
        <p className="mt-1 flex items-center gap-2 text-base text-bark">
          <User size={18} aria-hidden /> {row.userName}
        </p>
      )}
      <p className="mt-2 flex items-center gap-2 text-base text-bark">
        <Clock size={18} aria-hidden /> {f.time(row.startTime)} – {f.time(row.endTime)}
      </p>
      <p className="mt-1 text-lg text-walnut">{row.reason}</p>
      {row.notes && (
        <p className="mt-1 text-base text-bark">
          {t("common.notesLabel")}: {row.notes}
        </p>
      )}
    </article>
  );
}
