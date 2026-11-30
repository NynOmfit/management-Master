import { ChevronRight, Phone, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, PageTitle } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LANGUAGE_NAMES } from "@/i18n";
import { requireAdmin } from "@/server/auth";
import { getT } from "@/server/i18n";
import { listUsers } from "@/server/queries/admin";

export default async function AdminUsers() {
  await requireAdmin();
  const { t } = await getT();
  const users = await listUsers();
  return (
    <div className="space-y-4">
      <PageTitle
        icon={<Users size={30} />}
        action={
          <ButtonLink href="/admin/users/new" variant="accent" icon={<UserPlus size={22} aria-hidden />}>
            {t("users.add")}
          </ButtonLink>
        }
      >
        {t("users.title")}
      </PageTitle>
      {users.length === 0 ? (
        <EmptyState>{t("users.empty")}</EmptyState>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {users.map((u) => (
            <li key={u.id}>
              <Link
                href={`/admin/users/${u.id}`}
                data-testid="user-row"
                className={`flex items-center gap-3 rounded-2xl border border-sand bg-linen p-4 shadow-card hover:border-forest/40 ${u.active ? "" : "opacity-70"}`}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest-tint font-serif text-2xl font-bold text-forest" aria-hidden>
                  {u.name.slice(0, 1)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xl font-bold">{u.name}</span>
                  <span className="flex flex-wrap items-center gap-x-3 text-base text-bark">
                    <span className="inline-flex items-center gap-1">
                      <Phone size={16} aria-hidden /> {u.phone}
                    </span>
                    <span>{LANGUAGE_NAMES[u.preferredLanguage]}</span>
                  </span>
                </span>
                <span className="flex flex-col items-end gap-1">
                  <StatusBadge tone={u.role === "ADMIN" ? "progress" : "neutral"}>{t(`users.role.${u.role}`)}</StatusBadge>
                  {!u.active && <StatusBadge tone="rejected">{t("users.inactive")}</StatusBadge>}
                </span>
                <ChevronRight className="text-bark" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
