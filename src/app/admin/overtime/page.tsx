import { Plus, Timer } from "lucide-react";
import { FilterBar } from "@/components/admin/FilterBar";
import { OvertimeCard } from "@/components/domain/RecordCards";
import { ButtonLink } from "@/components/ui/Button";
import { Card, EmptyState, PageTitle } from "@/components/ui/Card";
import { requireAdmin } from "@/server/auth";
import { getT } from "@/server/i18n";
import { listOvertime, listStaff, readFilter } from "@/server/queries/admin";

export default async function AdminOvertime({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const { t, f } = await getT();
  const filter = readFilter(await searchParams);
  const [rows, staff] = await Promise.all([listOvertime(filter), listStaff({ includeInactive: true })]);
  const total = rows.reduce((s, r) => s + r.totalMinutes, 0);
  return (
    <div className="space-y-4">
      <PageTitle
        icon={<Timer size={30} />}
        action={
          <ButtonLink href="/admin/overtime/new" variant="accent" icon={<Plus size={22} aria-hidden />}>
            {t("ot.add")}
          </ButtonLink>
        }
      >
        {t("ot.title")}
      </PageTitle>
      <FilterBar t={t} staff={staff} values={filter} basePath="/admin/overtime" />
      <Card>
        <p className="text-base font-semibold text-bark">{t("dash.totalOvertime")}</p>
        <p className="text-3xl font-bold text-olive">{f.duration(total)}</p>
      </Card>
      {rows.length === 0 ? (
        <EmptyState>{t("ot.empty")}</EmptyState>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {rows.map((r) => (
            <OvertimeCard key={r.id} row={r} />
          ))}
        </div>
      )}
    </div>
  );
}
