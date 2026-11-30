import { notFound } from "next/navigation";
import { MoneyUpdateForm } from "@/components/admin/Forms";
import { BackLink } from "@/components/ui/BackLink";
import { Card, PageTitle } from "@/components/ui/Card";
import { requireAdmin } from "@/server/auth";
import { getT } from "@/server/i18n";
import { getMoney } from "@/server/queries/admin";

export default async function EditMoney({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { t, f } = await getT();
  const record = await getMoney((await params).id);
  if (!record) notFound();
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <BackLink href="/admin/money" label={t("common.back")} />
      <PageTitle>{t("money.editTitle")}</PageTitle>
      <Card>
        <p className="mb-3 text-lg">
          <strong>{record.userName}</strong> · {record.reason} · {f.date(record.date)} {f.time(record.time)}
        </p>
        <MoneyUpdateForm record={record} />
      </Card>
    </div>
  );
}
