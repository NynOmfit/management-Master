import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Card";
import { getT } from "@/server/i18n";

export default async function NotFound() {
  const { t } = await getT();
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-4">
      <EmptyState>{t("common.pageNotFound")}</EmptyState>
      <ButtonLink href="/" full>
        {t("common.goHome")}
      </ButtonLink>
    </main>
  );
}
