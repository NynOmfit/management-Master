import { CalendarCheck2 } from "lucide-react";
import { AttendanceCorrection } from "@/components/admin/Forms";
import { EmptyState, PageTitle } from "@/components/ui/Card";
import { StatusBadge, type BadgeTone } from "@/components/ui/StatusBadge";
import { isValidDateString, todayIST } from "@/lib/dates";
import { requireAdmin } from "@/server/auth";
import { getT } from "@/server/i18n";
import { attendanceForDate, type DayStatus } from "@/server/queries/admin";

const TONE: Record<DayStatus, BadgeTone> = { PRESENT: "done", ABSENT: "rejected", LEAVE: "progress", NOT_MARKED: "neutral" };

export default async function AdminAttendance({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  await requireAdmin();
  const { t, f } = await getT();
  const today = todayIST();
  const asked = (await searchParams).date;
  const date = asked && isValidDateString(asked) && asked <= today ? asked : today;
  const rows = await attendanceForDate(date);
  const label = (s: DayStatus) =>
    s === "PRESENT" ? t("att.status.PRESENT") : s === "ABSENT" ? t("att.status.ABSENT") : s === "LEAVE" ? t("att.onLeave") : t("att.notMarked");

  return (
    <div className="space-y-4">
      <PageTitle icon={<CalendarCheck2 size={30} />}>{t("att.title")}</PageTitle>
      <form method="get" className="flex flex-wrap items-end gap-3 rounded-2xl border border-sand bg-linen p-4 shadow-card">
        <label className="block flex-1">
          <span className="label">{t("common.date")}</span>
          <input type="date" name="date" defaultValue={date} max={today} className="input" />
        </label>
        <button type="submit" className="min-h-[3.25rem] rounded-xl bg-forest px-5 text-lg font-semibold text-linen">
          {t("common.show")}
        </button>
      </form>
      <h2 className="text-2xl">{t("att.forDate", { date: f.longDate(date) })}</h2>
      {rows.length === 0 ? (
        <EmptyState>{t("users.empty")}</EmptyState>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {rows.map((r) => (
            <li key={r.userId} data-testid="attendance-row" className="rounded-2xl border border-sand bg-linen p-4 shadow-card">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xl font-bold">{r.name}</span>
                <StatusBadge tone={TONE[r.status]}>{label(r.status)}</StatusBadge>
              </div>
              {r.markedAt && r.status === "PRESENT" && (
                <p className="-mt-2 mb-3 text-base text-bark">{t("att.markedAt", { time: f.clock(r.markedAt) })}</p>
              )}
              <AttendanceCorrection userId={r.userId} date={date} current={r.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
