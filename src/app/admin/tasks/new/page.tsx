import { TaskForm } from "@/components/admin/Forms";
import { BackLink } from "@/components/ui/BackLink";
import { Card, PageTitle } from "@/components/ui/Card";
import { todayIST } from "@/lib/dates";
import { requireAdmin } from "@/server/auth";
import { getT } from "@/server/i18n";
import { listStaff } from "@/server/queries/admin";

export default async function NewTask() {
  await requireAdmin();
  const { t } = await getT();
  const staff = await listStaff();
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <BackLink href="/admin/tasks" label={t("common.back")} />
      <PageTitle>{t("tasks.new")}</PageTitle>
      <Card>
        <TaskForm staff={staff} today={todayIST()} />
      </Card>
    </div>
  );
}
