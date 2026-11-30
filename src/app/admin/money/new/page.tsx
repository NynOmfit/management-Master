import { MoneyForm } from "@/components/admin/Forms";
import { BackLink } from "@/components/ui/BackLink";
import { Card, PageTitle } from "@/components/ui/Card";
import { nowTimeIST, todayIST } from "@/lib/dates";
import { requireAdmin } from "@/server/auth";
import { getT } from "@/server/i18n";
import { listStaff } from "@/server/queries/admin";

export default async function NewMoney() {
  await requireAdmin();
  const { t } = await getT();
  const staff = await listStaff();
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <BackLink href="/admin/money" label={t("common.back")} />
      <PageTitle>{t("money.newTitle")}</PageTitle>
      <Card>
        <MoneyForm staff={staff} today={todayIST()} now={nowTimeIST()} />
      </Card>
    </div>
  );
}
