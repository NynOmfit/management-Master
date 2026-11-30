import { CalendarCheck2, ChevronRight, Languages, LogOut, Palmtree, Timer } from "lucide-react";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { Card, PageTitle } from "@/components/ui/Card";
import { logoutAction } from "@/server/actions/auth";
import { requireStaff } from "@/server/auth";
import { getT } from "@/server/i18n";

export default async function MorePage() {
  await requireStaff();
  const { lang, t } = await getT();
  const links = [
    { href: "/attendance", label: t("nav.attendance"), icon: <CalendarCheck2 size={28} /> },
    { href: "/leave", label: t("nav.leaves"), icon: <Palmtree size={28} /> },
    { href: "/overtime", label: t("nav.overtime"), icon: <Timer size={28} /> },
  ];
  return (
    <div className="space-y-4">
      <PageTitle>{t("more.title")}</PageTitle>
      <ul className="space-y-3">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="flex min-h-[4.5rem] items-center gap-4 rounded-2xl border border-sand bg-linen px-5 text-xl font-semibold text-walnut shadow-card hover:border-forest/40"
            >
              <span className="text-brass" aria-hidden>{l.icon}</span>
              <span className="flex-1">{l.label}</span>
              <ChevronRight className="text-bark" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <Card title={t("lang.label")} icon={<Languages />}>
        <LanguageSwitcher current={lang} label={t("lang.label")} large />
      </Card>
      <form action={logoutAction}>
        <button
          type="submit"
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl border-2 border-sand-deep bg-linen text-lg font-semibold text-bark hover:bg-sand/40"
        >
          <LogOut size={22} aria-hidden /> {t("nav.logout")}
        </button>
      </form>
    </div>
  );
}
