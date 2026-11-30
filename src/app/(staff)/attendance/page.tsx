import { CalendarCheck2 } from "lucide-react";
import { AttendanceCard } from "@/components/domain/AttendanceCard";
import { Card, EmptyState, PageTitle } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireStaff } from "@/server/auth";
import { getT } from "@/server/i18n";
import { getMyAttendance } from "@/server/queries/staff";

export default async function MyAttendancePage() {
  const user = await requireStaff();
  const { t, f } = await getT();
  const data = await getMyAttendance(user);
  const previous = data.rows.filter((r) => r.date !== data.today);
  return (
    <div className="space-y-4">
      <PageTitle icon={<CalendarCheck2 size={30} />}>{t("att.title")}</PageTitle>
      <AttendanceCard
        today={data.today}
        onLeave={data.onLeaveToday}
        record={data.todayRecord ? { status: data.todayRecord.status, markedAt: data.todayRecord.markedAt.toISOString() } : null}
      />
      <Card title={t("att.history")}>
        <p className="mb-3 text-lg font-semibold text-forest">{t("att.daysPresentMonth", { n: data.presentThisMonth })}</p>
        {previous.length === 0 ? (
          <EmptyState>{t("att.empty")}</EmptyState>
        ) : (
          <ul className="divide-y divide-sand">
            {previous.map((r) => (
              <li key={r.id} className="flex min-h-14 items-center justify-between gap-3 py-2">
                <span className="text-lg">{f.longDate(r.date)}</span>
                <StatusBadge tone={r.status === "PRESENT" ? "done" : "rejected"}>{t(`att.status.${r.status}`)}</StatusBadge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
