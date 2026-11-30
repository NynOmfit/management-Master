import { Plus, Wallet } from "lucide-react";
import { FilterBar } from "@/components/admin/FilterBar";
import { MoneyCard, MoneyFlow } from "@/components/domain/MoneyCard";
import { ButtonLink } from "@/components/ui/Button";
import { Card, EmptyState, PageTitle } from "@/components/ui/Card";
import { requireAdmin } from "@/server/auth";
import { getT } from "@/server/i18n";
import { listMoney, listStaff, readFilter } from "@/server/queries/admin";

export default async function AdminMoney({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const { t } = await getT();
  const filter = readFilter(await searchParams);
  const [{ totals, rows }, staff] = await Promise.all([listMoney(filter), listStaff({ includeInactive: true })]);
  return (
    <div className="space-y-4">
      <PageTitle
        icon={<Wallet size={30} />}
        action={
          <ButtonLink href="/admin/money/new" variant="accent" icon={<Plus size={22} aria-hidden />}>
            {t("money.add")}
          </ButtonLink>
        }
      >
        {t("money.records")}
      </PageTitle>
      <FilterBar t={t} staff={staff} values={filter} basePath="/admin/money" />
      <Card>
        <MoneyFlow totals={totals} />
      </Card>
      {rows.length === 0 ? (
        <EmptyState>{t("money.empty")}</EmptyState>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {rows.map((r) => (
            <MoneyCard key={r.id} row={r} editHref={`/admin/money/${r.id}`} />
          ))}
        </div>
      )}
    </div>
  );
}
