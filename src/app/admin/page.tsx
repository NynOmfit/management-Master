import { CalendarCheck2, ClipboardList, Timer, Wallet } from "lucide-react";
import { FilterBar } from "@/components/admin/FilterBar";
import { MoneyFlow } from "@/components/domain/MoneyCard";
import { Card, CardLink, EmptyState, PageTitle, Stat } from "@/components/ui/Card";
import { requireAdmin } from "@/server/auth";
import { getT } from "@/server/i18n";
import { getDashboard, listStaff, readFilter } from "@/server/queries/admin";

export default async function Dashboard({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const { t, f } = await getT();
  const filter = readFilter(await searchParams);
  const [d, staff] = await Promise.all([getDashboard(filter), listStaff()]);

  return (
    <div className="space-y-5">
      <PageTitle>{t("dash.title")}</PageTitle>
      <p className="-mt-3 text-lg text-bark">{t("dash.today", { date: f.longDate(d.today) })}</p>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={t("dash.attendance")} icon={<CalendarCheck2 />} action={<CardLink href="/admin/attendance">{t("home.seeAll")}</CardLink>}>
          <div className="grid grid-cols-2 gap-2" data-testid="dash-attendance">
            <Stat label={t("att.status.PRESENT")} value={d.attendance.present} tone="forest" />
            <Stat label={t("att.status.ABSENT")} value={d.attendance.absent} tone="rust" />
            <Stat label={t("att.onLeave")} value={d.attendance.leave} tone="olive" />
            <Stat label={t("dash.pendingLeaves")} value={d.attendance.pendingLeaves} tone="clay" />
          </div>
          {d.attendance.pendingLeaves > 0 && (
            <div className="mt-2">
              <CardLink href="/admin/leaves">{t("leave.pendingRequests")}</CardLink>
            </div>
          )}
        </Card>

        <Card title={t("dash.tasks")} icon={<ClipboardList />} action={<CardLink href="/admin/tasks">{t("home.seeAll")}</CardLink>}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" data-testid="dash-tasks">
            <Stat label={t("tasks.total")} value={d.tasks.total} />
            <Stat label={t("tasks.status.PENDING")} value={d.tasks.PENDING} tone="clay" />
            <Stat label={t("tasks.status.IN_PROGRESS")} value={d.tasks.IN_PROGRESS} tone="olive" />
            <Stat label={t("tasks.status.COMPLETED")} value={d.tasks.COMPLETED} tone="forest" />
            <Stat label={t("tasks.nearTarget")} value={d.tasks.near} tone="terracotta" />
          </div>
        </Card>
      </div>

      <h2 className="pt-2 text-2xl">{t("dash.filter")}</h2>
      <FilterBar t={t} staff={staff} values={filter} basePath="/admin" />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={t("dash.money")} icon={<Wallet />} action={<CardLink href="/admin/money">{t("home.seeAll")}</CardLink>}>
          <MoneyFlow totals={d.money} stacked />
        </Card>

        <Card title={t("dash.overtime")} icon={<Timer />} action={<CardLink href="/admin/overtime">{t("home.seeAll")}</CardLink>}>
          <p className="text-base font-semibold text-bark">{t("dash.totalOvertime")}</p>
          <p className="mb-3 text-3xl font-bold text-olive" data-testid="dash-ot-total">
            {f.duration(d.overtime.total)}
          </p>
          {d.overtime.total === 0 ? (
            <EmptyState>{t("ot.empty")}</EmptyState>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <h3 className="mb-1 font-sans text-base font-bold text-walnut">{t("ot.byUser")}</h3>
                <ul className="divide-y divide-sand">
                  {d.overtime.byUser.map((u) => (
                    <li key={u.name} className="flex justify-between gap-2 py-2 text-base">
                      <span>{u.name}</span>
                      <strong className="tabular-nums text-olive">{f.duration(u.minutes)}</strong>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-1 font-sans text-base font-bold text-walnut">{t("ot.byDate")}</h3>
                <ul className="divide-y divide-sand">
                  {d.overtime.byDate.map((x) => (
                    <li key={x.date} className="flex justify-between gap-2 py-2 text-base">
                      <span>{f.date(x.date)}</span>
                      <strong className="tabular-nums text-olive">{f.duration(x.minutes)}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
