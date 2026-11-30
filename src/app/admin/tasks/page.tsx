import { ClipboardList, Plus } from "lucide-react";
import { FilterBar } from "@/components/admin/FilterBar";
import { TaskCard } from "@/components/domain/TaskCard";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, PageTitle } from "@/components/ui/Card";
import { todayIST } from "@/lib/dates";
import { requireAdmin } from "@/server/auth";
import { getT } from "@/server/i18n";
import { listStaff, listTasks, readFilter } from "@/server/queries/admin";

export default async function AdminTasks({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const { t } = await getT();
  const params = await searchParams;
  const filter = readFilter(params);
  const status = typeof params.status === "string" ? params.status : undefined;
  const [tasks, staff] = await Promise.all([listTasks({ userId: filter.userId, status }), listStaff()]);
  const today = todayIST();

  return (
    <div className="space-y-4">
      <PageTitle
        icon={<ClipboardList size={30} />}
        action={
          <ButtonLink href="/admin/tasks/new" variant="accent" icon={<Plus size={22} aria-hidden />}>
            {t("tasks.new")}
          </ButtonLink>
        }
      >
        {t("tasks.all")}
      </PageTitle>
      <FilterBar
        t={t}
        staff={staff}
        values={filter}
        basePath="/admin/tasks"
        showDates={false}
        extra={
          <label className="block">
            <span className="label">{t("common.status")}</span>
            <select name="status" defaultValue={status ?? ""} className="input">
              <option value="">{t("common.all")}</option>
              {(["PENDING", "IN_PROGRESS", "COMPLETED"] as const).map((s) => (
                <option key={s} value={s}>
                  {t(`tasks.status.${s}`)}
                </option>
              ))}
            </select>
          </label>
        }
      />
      {tasks.length === 0 ? (
        <EmptyState>{t("tasks.empty")}</EmptyState>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} today={today} showAssignee editHref={`/admin/tasks/${task.id}`} />
          ))}
        </div>
      )}
    </div>
  );
}
