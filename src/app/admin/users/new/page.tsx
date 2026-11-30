import { UserForm } from "@/components/admin/Forms";
import { BackLink } from "@/components/ui/BackLink";
import { Card, PageTitle } from "@/components/ui/Card";
import { requireAdmin } from "@/server/auth";
import { getT } from "@/server/i18n";

export default async function NewUser() {
  await requireAdmin();
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <BackLink href="/admin/users" label={t("common.back")} />
      <PageTitle>{t("users.add")}</PageTitle>
      <Card>
        <UserForm />
      </Card>
    </div>
  );
}
