import { CalendarCheck2, ChevronRight, LogOut, Palmtree, Timer } from "lucide-react";
import Link from "next/link";
import { PageTitle } from "@/components/ui/Card";
import { logoutAction } from "@/server/actions/auth";
import { requireAdmin } from "@/server/auth";
import { getT } from "@/server/i18n";

export default async function AdminMore() {
  await requireAdmin();
  const { t } = await getT();
  const links = [
    { href: "/admin/attendance", label: t("nav.attendance"), icon: <CalendarCheck2 size={28} /> },
    { href: "/admin/leaves", label: t("nav.leaves"), icon: <Palmtree size={28} /> },
    { href: "/admin/overtime", label: t("nav.overtime"), icon: <Timer size={28} /> },
  ];
  return (
    <div className="space-y-4">
      <PageTitle>{t("more.title")}</PageTitle>
      <ul className="space-y-3">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="flex min-h-[4.5rem] items-center gap-4 rounded-2xl border border-sand bg-linen px-5 text-xl font-semibold shadow-card hover:border-forest/40"
            >
              <span className="text-brass" aria-hidden>{l.icon}</span>
              <span className="flex-1">{l.label}</span>
              <ChevronRight className="text-bark" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <form action={logoutAction}>
        <button type="submit" className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl border-2 border-sand-deep bg-linen text-lg font-semibold text-bark">
          <LogOut size={22} aria-hidden /> {t("nav.logout")}
        </button>
      </form>
    </div>
  );
}
