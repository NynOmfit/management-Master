import { notFound } from "next/navigation";
import { TaskForm } from "@/components/admin/Forms";
import { BackLink } from "@/components/ui/BackLink";
import { Card, PageTitle } from "@/components/ui/Card";
import { todayIST } from "@/lib/dates";
import { requireAdmin } from "@/server/auth";
import { getT } from "@/server/i18n";
import { getTask, listStaff } from "@/server/queries/admin";

export default async function EditTask({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { t } = await getT();
  const [task, staff] = await Promise.all([getTask((await params).id), listStaff()]);
  if (!task) notFound();
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <BackLink href="/admin/tasks" label={t("common.back")} />
      <PageTitle>{t("tasks.edit")}</PageTitle>
      <Card>
        <TaskForm staff={staff} today={todayIST()} task={task} />
      </Card>
    </div>
  );
}
