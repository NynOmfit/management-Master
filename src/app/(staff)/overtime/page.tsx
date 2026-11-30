import { Timer } from "lucide-react";
import { OvertimeCard } from "@/components/domain/RecordCards";
import { Card, EmptyState, PageTitle } from "@/components/ui/Card";
import { requireStaff } from "@/server/auth";
import { getT } from "@/server/i18n";
import { getMyOvertime } from "@/server/queries/staff";

export default async function MyOvertimePage() {
  const user = await requireStaff();
  const { t, f } = await getT();
  const { rows, monthMinutes } = await getMyOvertime(user);
  return (
    <div className="space-y-4">
      <PageTitle icon={<Timer size={30} />}>{t("ot.my")}</PageTitle>
      <Card>
        <p className="text-base font-semibold text-bark">{t("common.thisMonth")}</p>
        <p className="text-3xl font-bold text-olive" data-testid="ot-month">{f.duration(monthMinutes)}</p>
      </Card>
      {rows.length === 0 ? (
        <EmptyState>{t("ot.empty")}</EmptyState>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <OvertimeCard key={r.id} row={r} />
          ))}
        </div>
      )}
    </div>
  );
}
