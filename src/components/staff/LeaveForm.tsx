"use client";

import { Send } from "lucide-react";
import { useI18n } from "@/components/I18nProvider";
import { ActionForm, TextAreaField, TextField } from "@/components/forms/ActionForm";
import { applyLeaveAction } from "@/server/actions/leaves";

export function LeaveForm({ today }: { today: string }) {
  const { t } = useI18n();
  return (
    <ActionForm action={applyLeaveAction} submitLabel={t("leave.apply")} submitIcon={<Send size={20} aria-hidden />} testId="leave-form">
      <TextField name="leaveDate" label={t("leave.date")} type="date" min={today} defaultValue={today} />
      <TextAreaField name="reason" label={t("common.reason")} placeholder={t("leave.reasonPlaceholder")} maxLength={300} />
    </ActionForm>
  );
}
