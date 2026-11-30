"use client";

import { KeyRound, LogIn } from "lucide-react";
import { useI18n } from "@/components/I18nProvider";
import { ActionForm, TextField } from "@/components/forms/ActionForm";
import { loginAction } from "@/server/actions/auth";

export function LoginForm({ mode }: { mode: "staff" | "admin" }) {
  const { t } = useI18n();
  return (
    <ActionForm action={loginAction} submitLabel={t("login.submit")} submitIcon={<LogIn size={22} aria-hidden />} resetOnSuccess={false} testId="login-form">
      <input type="hidden" name="mode" value={mode} />
      <TextField name="phone" label={t("login.phone")} type="tel" inputMode="tel" autoComplete="tel" maxLength={14} placeholder="98XXXXXXXX" />
      {mode === "staff" ? (
        <TextField name="secret" label={t("login.pin")} type="password" inputMode="numeric" autoComplete="current-password" maxLength={4} placeholder="● ● ● ●" />
      ) : (
        <TextField name="secret" label={t("login.password")} type="password" autoComplete="current-password" maxLength={200} />
      )}
      <p className="flex items-center gap-2 text-base text-bark">
        <KeyRound size={18} aria-hidden /> {t("login.help")}
      </p>
    </ActionForm>
  );
}
