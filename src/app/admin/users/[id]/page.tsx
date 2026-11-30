import { notFound } from "next/navigation";
import { UserForm } from "@/components/admin/Forms";
import { BackLink } from "@/components/ui/BackLink";
import { Card, PageTitle } from "@/components/ui/Card";
import { requireAdmin } from "@/server/auth";
import { getT } from "@/server/i18n";
import { getUser } from "@/server/queries/admin";

export default async function EditUser({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { t } = await getT();
  const user = await getUser((await params).id);
  if (!user) notFound();
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <BackLink href="/admin/users" label={t("common.back")} />
      <PageTitle>{t("users.edit")}</PageTitle>
      <Card>
        <UserForm user={user} />
      </Card>
    </div>
  );
}
