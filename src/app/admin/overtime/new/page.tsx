import { OvertimeForm } from "@/components/admin/Forms";
import { BackLink } from "@/components/ui/BackLink";
import { Card, PageTitle } from "@/components/ui/Card";
import { todayIST } from "@/lib/dates";
import { requireAdmin } from "@/server/auth";
import { getT } from "@/server/i18n";
import { listStaff } from "@/server/queries/admin";

export default async function NewOvertime() {
  await requireAdmin();
  const { t } = await getT();
  const staff = await listStaff();
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <BackLink href="/admin/overtime" label={t("common.back")} />
      <PageTitle>{t("ot.add")}</PageTitle>
      <Card>
        <OvertimeForm staff={staff} today={todayIST()} />
      </Card>
    </div>
  );
}
