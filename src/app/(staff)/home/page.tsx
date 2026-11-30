import { ClipboardList, Palmtree, Timer, Wallet } from "lucide-react";
import { AttendanceCard } from "@/components/domain/AttendanceCard";
import { MoneyFlow } from "@/components/domain/MoneyCard";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardLink } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireStaff } from "@/server/auth";
import { getT } from "@/server/i18n";
import { getStaffHome } from "@/server/queries/staff";

export default async function StaffHome() {
  const user = await requireStaff();
  const { t, f } = await getT();
  const home = await getStaffHome(user);

  return (
    <div className="space-y-4">
      <AttendanceCard
        today={home.today}
        onLeave={home.onLeaveToday}
        record={home.attendance ? { status: home.attendance.status, markedAt: home.attendance.markedAt.toISOString() } : null}
      />

      <Card title={t("home.myTasks")} icon={<ClipboardList />} action={<CardLink href="/tasks">{t("home.seeAll")}</CardLink>}>
        <div className="flex flex-wrap gap-2" data-testid="home-task-counts">
          <StatusBadge tone="pending">{t("home.pendingCount", { n: home.tasks.PENDING })}</StatusBadge>
          {home.tasks.IN_PROGRESS > 0 && <StatusBadge tone="progress">{t("home.inProgressCount", { n: home.tasks.IN_PROGRESS })}</StatusBadge>}
          <StatusBadge tone="done">{t("home.completedCount", { n: home.tasks.COMPLETED })}</StatusBadge>
        </div>
        {home.tasks.near > 0 && (
          <p className="mt-3 rounded-xl bg-terracotta-tint/70 px-3 py-2 text-lg font-semibold text-terracotta-dark">
            {t("home.nearTarget", { n: home.tasks.near })}
          </p>
        )}
      </Card>

      <Card title={t("home.money")} icon={<Wallet />} action={<CardLink href="/money">{t("home.seeAll")}</CardLink>}>
        <MoneyFlow totals={home.money} title={t("money.givenToDate")} stacked />
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title={t("home.leave")} icon={<Palmtree />}>
          <p className="mb-3 text-lg" data-testid="home-leave">
            {home.pendingLeaves > 0 ? t("home.leavePending", { n: home.pendingLeaves }) : t("home.noLeavePending")}
          </p>
          <ButtonLink href="/leave" variant="secondary" size="md" full>
            {t("leave.apply")}
          </ButtonLink>
        </Card>
        <Card title={t("home.overtime")} icon={<Timer />}>
          <p className="text-lg" data-testid="home-overtime">
            {t("home.overtimeMonth", { hours: f.duration(home.overtimeMinutesThisMonth) })}
          </p>
          <div className="mt-2">
            <CardLink href="/overtime">{t("home.seeAll")}</CardLink>
          </div>
        </Card>
      </div>
    </div>
  );
}
