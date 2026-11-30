"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Card";

/** Friendly screen for unexpected problems (never shows technical errors). */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useI18n();
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    console.error(error);
    setOffline(typeof navigator !== "undefined" && !navigator.onLine);
  }, [error]);
  return (
    <main className="mx-auto flex min-h-[70dvh] max-w-md flex-col justify-center gap-4 px-4">
      <EmptyState>{offline ? t("common.offline") : t("common.somethingWrong")}</EmptyState>
      <Button onClick={reset} full icon={<RotateCcw size={20} aria-hidden />}>
        {t("common.tryAgain")}
      </Button>
      <ButtonLink href="/" variant="secondary" full>
        {t("common.goHome")}
      </ButtonLink>
    </main>
  );
}
