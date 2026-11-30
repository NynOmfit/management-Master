import { Palmtree } from "lucide-react";
import { LeaveCard } from "@/components/domain/RecordCards";
import { EmptyState, PageTitle } from "@/components/ui/Card";
import { requireAdmin } from "@/server/auth";
import { getT } from "@/server/i18n";
import { listLeaves } from "@/server/queries/admin";

export default async function AdminLeaves() {
  await requireAdmin();
  const { t } = await getT();
  const leaves = await listLeaves();
  const pending = leaves.filter((l) => l.status === "PENDING");
  const decided = leaves.filter((l) => l.status !== "PENDING");
  return (
    <div className="space-y-4">
      <PageTitle icon={<Palmtree size={30} />}>{t("leave.title")}</PageTitle>
      <h2 className="text-2xl">{t("leave.pendingRequests")}</h2>
      {pending.length === 0 ? (
        <EmptyState>{t("leave.empty")}</EmptyState>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {pending.map((l) => (
            <LeaveCard key={l.id} leave={l} canDecide />
          ))}
        </div>
      )}
      <h2 className="pt-4 text-2xl">{t("leave.history")}</h2>
      {decided.length === 0 ? (
        <EmptyState>{t("common.noData")}</EmptyState>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {decided.map((l) => (
            <LeaveCard key={l.id} leave={l} />
          ))}
        </div>
      )}
    </div>
  );
}
