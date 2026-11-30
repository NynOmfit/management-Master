import { Palmtree } from "lucide-react";
import { LeaveCard } from "@/components/domain/RecordCards";
import { LeaveForm } from "@/components/staff/LeaveForm";
import { Card, EmptyState, PageTitle } from "@/components/ui/Card";
import { todayIST } from "@/lib/dates";
import { requireStaff } from "@/server/auth";
import { getT } from "@/server/i18n";
import { getMyLeaves } from "@/server/queries/staff";

export default async function MyLeavePage() {
  const user = await requireStaff();
  const { t } = await getT();
  const leaves = await getMyLeaves(user);
  return (
    <div className="space-y-4">
      <PageTitle icon={<Palmtree size={30} />}>{t("leave.title")}</PageTitle>
      <Card title={t("leave.apply")}>
        <LeaveForm today={todayIST()} />
      </Card>
      <h2 className="pt-2 text-2xl">{t("leave.my")}</h2>
      {leaves.length === 0 ? (
        <EmptyState>{t("leave.empty")}</EmptyState>
      ) : (
        <div className="space-y-3">
          {leaves.map((l) => (
            <LeaveCard key={l.id} leave={l} />
          ))}
        </div>
      )}
    </div>
  );
}
