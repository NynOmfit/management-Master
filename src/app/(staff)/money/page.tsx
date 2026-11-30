import { Wallet } from "lucide-react";
import { MoneyCard, MoneyFlow } from "@/components/domain/MoneyCard";
import { Card, EmptyState, PageTitle } from "@/components/ui/Card";
import { requireStaff } from "@/server/auth";
import { getT } from "@/server/i18n";
import { getMyMoney } from "@/server/queries/staff";

export default async function MyMoneyPage() {
  const user = await requireStaff();
  const { t } = await getT();
  const { totals, rows } = await getMyMoney(user);
  return (
    <div className="space-y-4">
      <PageTitle icon={<Wallet size={30} />}>{t("money.myMoney")}</PageTitle>
      <Card>
        <MoneyFlow totals={totals} title={t("money.givenToDate")} />
      </Card>
      <h2 className="pt-2 text-2xl">{t("money.records")}</h2>
      {rows.length === 0 ? (
        <EmptyState>{t("money.empty")}</EmptyState>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <MoneyCard key={r.id} row={r} />
          ))}
        </div>
      )}
    </div>
  );
}
