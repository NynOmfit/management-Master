import { ClipboardList, House, LayoutGrid, Wallet } from "lucide-react";
import { BottomNavigation } from "@/components/layout/Navigation";
import { UserHeader } from "@/components/layout/UserHeader";
import { requireStaff } from "@/server/auth";
import { getT } from "@/server/i18n";

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  const { lang, t } = await getT();
  const items = [
    { href: "/home", label: t("nav.home"), icon: <House size={26} /> },
    { href: "/tasks", label: t("nav.tasks"), icon: <ClipboardList size={26} /> },
    { href: "/money", label: t("nav.money"), icon: <Wallet size={26} /> },
    { href: "/more", label: t("nav.more"), icon: <LayoutGrid size={26} />, match: ["/attendance", "/leave", "/overtime"] },
  ];
  return (
    <div className="min-h-dvh">
      <UserHeader name={user.name} greeting={t("common.hello", { name: user.name })} lang={lang} langLabel={t("lang.label")} />
      <main className="mx-auto max-w-2xl px-4 pb-32 pt-4">{children}</main>
      <BottomNavigation items={items} label={t("nav.main")} />
    </div>
  );
}
