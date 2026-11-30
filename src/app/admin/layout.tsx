import { CalendarCheck2, ClipboardList, LayoutDashboard, LayoutGrid, LogOut, Palmtree, Timer, Users, Wallet } from "lucide-react";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { BottomNavigation, SideNavigation } from "@/components/layout/Navigation";
import { BrandMark } from "@/components/layout/UserHeader";
import { Leaf } from "@/components/ui/Card";
import { logoutAction } from "@/server/actions/auth";
import { requireAdmin } from "@/server/auth";
import { getT } from "@/server/i18n";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const { lang, t } = await getT();

  const full = [
    { href: "/admin", label: t("nav.dashboard"), icon: <LayoutDashboard size={22} />, exact: true },
    { href: "/admin/tasks", label: t("nav.tasks"), icon: <ClipboardList size={22} /> },
    { href: "/admin/money", label: t("nav.money"), icon: <Wallet size={22} /> },
    { href: "/admin/attendance", label: t("nav.attendance"), icon: <CalendarCheck2 size={22} /> },
    { href: "/admin/leaves", label: t("nav.leaves"), icon: <Palmtree size={22} /> },
    { href: "/admin/overtime", label: t("nav.overtime"), icon: <Timer size={22} /> },
    { href: "/admin/users", label: t("nav.users"), icon: <Users size={22} /> },
  ];
  const mobile = [
    { href: "/admin", label: t("nav.dashboard"), icon: <LayoutDashboard size={24} />, exact: true },
    { href: "/admin/tasks", label: t("nav.tasks"), icon: <ClipboardList size={24} /> },
    { href: "/admin/money", label: t("nav.money"), icon: <Wallet size={24} /> },
    { href: "/admin/users", label: t("nav.users"), icon: <Users size={24} /> },
    {
      href: "/admin/more",
      label: t("nav.more"),
      icon: <LayoutGrid size={24} />,
      match: ["/admin/attendance", "/admin/leaves", "/admin/overtime"],
    },
  ];

  const logout = (
    <form action={logoutAction}>
      <button type="submit" className="flex min-h-12 w-full items-center gap-3 rounded-xl px-4 text-lg font-semibold text-linen/90 hover:bg-forest-dark">
        <LogOut size={22} aria-hidden /> {t("nav.logout")}
      </button>
    </form>
  );

  return (
    <div className="min-h-dvh lg:flex">
      {/* Desktop / tablet: left menu */}
      <aside className="hidden w-72 shrink-0 bg-forest text-linen lg:block">
        <div className="sticky top-0 flex h-dvh flex-col gap-6 overflow-y-auto px-4 py-6">
        <div className="flex items-center gap-2.5 px-2">
          <span className="text-brass-light" aria-hidden>
            <Leaf size={34} />
          </span>
          <div className="font-serif text-2xl font-bold leading-tight text-linen" lang="en">
            Management Master
          </div>
        </div>
        <p className="px-2 text-base text-linen/80">
          {user.name} · {t("users.role.ADMIN")}
        </p>
        <SideNavigation items={full} label={t("nav.main")} footer={logout} />
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Phone: top bar */}
        <header className="border-b border-sand bg-linen/80 lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <BrandMark />
            <p className="text-sm font-semibold text-bark">{user.name}</p>
          </div>
          <div className="rule" />
        </header>
        <main className="mx-auto max-w-5xl px-4 pb-32 pt-4 lg:px-8 lg:pb-12">{children}</main>
      </div>

      <BottomNavigation items={mobile} label={t("nav.main")} className="lg:hidden" />
    </div>
  );
}
