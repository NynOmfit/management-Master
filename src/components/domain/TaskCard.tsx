"use client";

import { CalendarDays, CheckCheck, Clock, Globe, Pencil, Play, User } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useI18n } from "@/components/I18nProvider";
import { StatusBadge, taskTone } from "@/components/ui/StatusBadge";
import { targetState } from "@/lib/rules";
import { setTaskStatusAction } from "@/server/actions/tasks";
import type { TaskView } from "@/server/queries/staff";

export function TaskCard({
  task,
  today,
  showActions = false,
  showAssignee = false,
  editHref,
}: {
  task: TaskView;
  today: string;
  showActions?: boolean;
  showAssignee?: boolean;
  editHref?: string;
}) {
  const { t, f } = useI18n();
  const [status, setStatus] = useState<TaskView["status"]>(task.status);
  const [showTranslations, setShowTranslations] = useState(false);
  const [isPending, startTransition] = useTransition();

  const state = targetState(task.targetDate, today, status);
  const hint =
    state === "near" ? t("tasks.near") : state === "today" ? t("tasks.today") : state === "passed" ? t("tasks.passed") : null;
  const highlight = (state === "near" || state === "today" || state === "passed") && status !== "COMPLETED";

  const handleStatusChange = (nextStatus: "IN_PROGRESS" | "COMPLETED") => {
    const prevStatus = status;
    // Optimistic UI update
    setStatus(nextStatus);
    startTransition(async () => {
      const fd = new FormData();
      fd.append("taskId", task.id);
      fd.append("status", nextStatus);
      const res = await setTaskStatusAction({ ok: false }, fd);
      if (!res.ok) {
        // Rollback if failed
        setStatus(prevStatus);
      }
    });
  };

  const hasTranslations = Boolean(task.titleEn || task.titleMr || task.titleHi);

  return (
    <article
      data-testid="task-card"
      className={`group rounded-2xl border bg-linen p-4 shadow-card transition-all duration-200 hover:shadow-lift ${
        highlight ? "border-terracotta/45 border-l-[6px]" : "border-sand"
      } ${status === "COMPLETED" ? "opacity-85 bg-linen/75" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-sans text-xl font-bold leading-snug text-walnut transition-colors duration-150">
          {task.title}
        </h3>
        <StatusBadge tone={taskTone(status)} className="transition-all duration-200">
          {t(`tasks.status.${status}`)}
        </StatusBadge>
      </div>

      <p className="mt-2 flex items-center gap-2 text-lg text-walnut">
        <CalendarDays size={20} className="shrink-0 text-brass" aria-hidden />
        {t("tasks.target", { date: f.date(task.targetDate) })}
      </p>

      {hint && status !== "COMPLETED" && (
        <p className="mt-1.5 flex items-center gap-2 text-base font-semibold text-terracotta-dark animate-fade-in">
          <Clock size={18} aria-hidden /> {hint}
        </p>
      )}

      {showAssignee && task.assignedUserName && (
        <p className="mt-1.5 flex items-center gap-2 text-base text-bark">
          <User size={18} aria-hidden /> {task.assignedUserName}
        </p>
      )}

      {task.description && (
        <p className="mt-3 whitespace-pre-line rounded-xl bg-parchment/70 px-3 py-2 text-base text-walnut transition-all duration-150">
          {task.description}
        </p>
      )}

      {/* Multilingual translations viewer for manager */}
      {showAssignee && hasTranslations && (
        <div className="mt-3 pt-2 border-t border-sand/70">
          <button
            type="button"
            onClick={() => setShowTranslations(!showTranslations)}
            className="flex items-center gap-1.5 text-xs font-semibold text-bark hover:text-forest transition-colors"
          >
            <Globe size={14} aria-hidden />
            <span>{showTranslations ? "Hide translations" : "View English · मराठी · हिंदी"}</span>
          </button>
          {showTranslations && (
            <div className="mt-2 space-y-1.5 rounded-xl bg-sand/30 p-2.5 text-xs text-walnut animate-fade-in">
              {task.titleEn && (
                <div>
                  <span className="font-bold text-forest">EN:</span> {task.titleEn}
                  {task.descriptionEn && <span className="text-bark"> — {task.descriptionEn}</span>}
                </div>
              )}
              {task.titleMr && (
                <div>
                  <span className="font-bold text-olive">MR:</span> {task.titleMr}
                  {task.descriptionMr && <span className="text-bark"> — {task.descriptionMr}</span>}
                </div>
              )}
              {task.titleHi && (
                <div>
                  <span className="font-bold text-terracotta-dark">HI:</span> {task.titleHi}
                  {task.descriptionHi && <span className="text-bark"> — {task.descriptionHi}</span>}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {showActions && status !== "COMPLETED" && (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          {status === "PENDING" && (
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleStatusChange("IN_PROGRESS")}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-forest/70 bg-linen px-4 font-semibold text-forest shadow-sm hover:bg-forest-tint active:scale-[0.98] transition-all duration-150 disabled:opacity-60"
            >
              <Play size={18} aria-hidden />
              <span>{t("tasks.start")}</span>
            </button>
          )}
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleStatusChange("COMPLETED")}
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-forest px-4 font-semibold text-linen shadow-card hover:bg-forest-dark active:scale-[0.98] transition-all duration-150 disabled:opacity-60"
          >
            <CheckCheck size={20} aria-hidden />
            <span>{t("tasks.markDone")}</span>
          </button>
        </div>
      )}

      {editHref && (
        <div className="mt-3 flex justify-end">
          <Link
            href={editHref}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 font-semibold text-forest hover:bg-forest-tint active:scale-95 transition-all"
          >
            <Pencil size={18} aria-hidden /> {t("common.edit")}
          </Link>
        </div>
      )}
    </article>
  );
}
