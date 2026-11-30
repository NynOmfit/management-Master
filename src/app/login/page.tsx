import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { BrandMark } from "@/components/layout/UserHeader";
import { getCurrentUser, homePathFor } from "@/server/auth";
import { getT } from "@/server/i18n";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ as?: string }> }) {
  const user = await getCurrentUser();
  if (user) redirect(homePathFor(user));
  const { lang, t } = await getT();
  const mode = (await searchParams).as === "manager" ? "admin" : "staff";

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <BrandMark />
        <p className="text-lg text-bark">{t("app.tagline")}</p>
      </div>

      <div className="flex justify-center">
        <LanguageSwitcher current={lang} label={t("lang.label")} large />
      </div>

      <section className="rounded-2xl border border-sand bg-linen p-5 shadow-lift">
        <h1 className="mb-4 text-3xl">{mode === "admin" ? t("login.adminLink") : t("login.title")}</h1>
        <LoginForm mode={mode} />
      </section>

      <div className="text-center">
        <Link
          href={mode === "admin" ? "/login" : "/login?as=manager"}
          className="inline-flex min-h-11 items-center px-3 text-base font-semibold text-forest underline underline-offset-4"
        >
          {mode === "admin" ? t("login.staffLink") : t("login.adminLink")}
        </Link>
      </div>
    </main>
  );
}
