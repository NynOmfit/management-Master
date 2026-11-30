"use client";

import { Check, Loader2, Save, Sparkles, UserPlus, X } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import {
  ActionForm,
  AmountField,
  CheckboxField,
  SelectField,
  SubmitButton,
  TextAreaField,
  TextField,
} from "@/components/forms/ActionForm";
import { LANGUAGE_NAMES, LANGUAGES } from "@/i18n";
import { paiseToRupeeInput, rupeesToPaise } from "@/lib/money";
import { minutesBetween } from "@/lib/rules";
import { correctAttendanceAction } from "@/server/actions/attendance";
import { createMoneyAction, updateMoneyAction } from "@/server/actions/money";
import { createOvertimeAction } from "@/server/actions/overtime";
import { createTaskAction, translateTaskAction, updateTaskAction } from "@/server/actions/tasks";
import { createUserAction, updateUserAction } from "@/server/actions/users";

type Staff = { id: string; name: string };
const staffOptions = (staff: Staff[]) => staff.map((s) => ({ value: s.id, label: s.name }));

// ---------------- Tasks ----------------

export function TaskForm({
  staff,
  today,
  task,
}: {
  staff: Staff[];
  today: string;
  task?: {
    id: string;
    title: string;
    description: string | null;
    titleEn?: string | null;
    descriptionEn?: string | null;
    titleMr?: string | null;
    descriptionMr?: string | null;
    titleHi?: string | null;
    descriptionHi?: string | null;
    assignedUserId: string;
    targetDate: string;
    status: string;
  };
}) {
  const { t } = useI18n();
  const editing = Boolean(task);

  const [titleEn, setTitleEn] = useState(task?.titleEn ?? (task?.title ?? ""));
  const [descEn, setDescEn] = useState(task?.descriptionEn ?? (task?.description ?? ""));
  const [titleMr, setTitleMr] = useState(task?.titleMr ?? "");
  const [descMr, setDescMr] = useState(task?.descriptionMr ?? "");
  const [titleHi, setTitleHi] = useState(task?.titleHi ?? "");
  const [descHi, setDescHi] = useState(task?.descriptionHi ?? "");
  const [translating, setTranslating] = useState(false);
  const [translateStatus, setTranslateStatus] = useState<string | null>(null);

  const handleAutoTranslate = async () => {
    const hasAnyTitle = titleEn.trim() || titleMr.trim() || titleHi.trim();
    if (!hasAnyTitle) {
      setTranslateStatus("Please enter a task title in any language first (English, Marathi, or Hindi).");
      return;
    }
    setTranslating(true);
    setTranslateStatus(null);
    try {
      const res = await translateTaskAction({
        titleEn,
        descriptionEn: descEn,
        titleMr,
        descriptionMr: descMr,
        titleHi,
        descriptionHi: descHi,
      });
      setTitleEn(res.titleEn);
      setDescEn(res.descriptionEn ?? "");
      setTitleMr(res.titleMr);
      setDescMr(res.descriptionMr ?? "");
      setTitleHi(res.titleHi);
      setDescHi(res.descriptionHi ?? "");
      setTranslateStatus("✓ Translated across English, Marathi, and Hindi!");
    } catch {
      setTranslateStatus("Automatic translation failed. You can type translations manually.");
    } finally {
      setTranslating(false);
    }
  };

  return (
    <ActionForm
      action={editing ? updateTaskAction : createTaskAction}
      submitLabel={t("common.save")}
      submitIcon={<Save size={20} aria-hidden />}
      withRequestId={!editing}
      resetOnSuccess={!editing}
      testId="task-form"
    >
      {task && <input type="hidden" name="id" value={task.id} />}

      {/* Auto-Translate Assistant */}
      <div className="rounded-xl border border-brass-light/50 bg-[#FBF7F0] p-3.5 space-y-2">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-base font-bold text-walnut">
              <Sparkles size={18} className="text-brass" aria-hidden />
              Universal Task Translation
            </p>
            <p className="text-sm text-bark">
              Type the task in <strong>any language</strong>, then click Auto-Translate to generate the other language versions.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAutoTranslate}
            disabled={translating}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-forest/50 bg-linen px-4 font-semibold text-forest shadow-sm hover:bg-forest-tint active:scale-95 transition-all disabled:opacity-60"
          >
            {translating ? <Loader2 className="animate-spin" size={18} aria-hidden /> : <Sparkles size={18} aria-hidden />}
            <span>{translating ? "Translating…" : "Auto-Translate"}</span>
          </button>
        </div>
        {translateStatus && (
          <p className="text-sm font-semibold text-forest-dark animate-fade-in">{translateStatus}</p>
        )}
      </div>

      {/* English Section */}
      <div className="rounded-xl border border-sand bg-linen/60 p-4 space-y-3">
        <div className="flex items-center gap-2 border-b border-sand pb-2">
          <span className="rounded bg-sand-deep/70 px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-walnut">English</span>
          <h3 className="font-serif text-lg font-bold text-forest">English</h3>
        </div>
        <TextField
          name="titleEn"
          label="Task title (English)"
          placeholder="e.g. Go to the market and buy vegetables"
          value={titleEn}
          onChange={setTitleEn}
          maxLength={200}
        />
        <TextAreaField
          name="descriptionEn"
          label="Description (English)"
          placeholder="e.g. Bring potatoes, tomatoes, and coriander"
          value={descEn}
          onChange={setDescEn}
          maxLength={2000}
        />
      </div>

      {/* Marathi Section */}
      <div className="rounded-xl border border-sand bg-linen/60 p-4 space-y-3">
        <div className="flex items-center gap-2 border-b border-sand pb-2">
          <span className="rounded bg-olive-tint px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-olive font-sans">मराठी</span>
          <h3 className="font-serif text-lg font-bold text-forest">Marathi (मराठी)</h3>
        </div>
        <TextField
          name="titleMr"
          label="कामाचे नाव (Marathi)"
          placeholder="उदा. बाजारात जाऊन भाजीपाला आणा"
          value={titleMr}
          onChange={setTitleMr}
          maxLength={200}
        />
        <TextAreaField
          name="descriptionMr"
          label="तपशील (Marathi)"
          placeholder="उदा. बटाटे, टोमॅटो आणि कोथिंबीर आणा"
          value={descMr}
          onChange={setDescMr}
          maxLength={2000}
        />
      </div>

      {/* Hindi Section */}
      <div className="rounded-xl border border-sand bg-linen/60 p-4 space-y-3">
        <div className="flex items-center gap-2 border-b border-sand pb-2">
          <span className="rounded bg-terracotta-tint px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-terracotta-dark font-sans">हिंदी</span>
          <h3 className="font-serif text-lg font-bold text-forest">Hindi (हिंदी)</h3>
        </div>
        <TextField
          name="titleHi"
          label="काम का नाम (Hindi)"
          placeholder="उदा. बाजार जाकर सब्ज़ियाँ लेकर आओ"
          value={titleHi}
          onChange={setTitleHi}
          maxLength={200}
        />
        <TextAreaField
          name="descriptionHi"
          label="विवरण (Hindi)"
          placeholder="उदा. आलू, टमाटर और धनिया लेकर आओ"
          value={descHi}
          onChange={setDescHi}
          maxLength={2000}
        />
      </div>

      {/* Assignment, Target Date, Status */}
      <div className="space-y-4 pt-1">
        <SelectField
          name="assignedUserId"
          label={t("tasks.assignTo")}
          options={staffOptions(staff)}
          placeholder={t("common.selectUser")}
          defaultValue={task?.assignedUserId}
        />
        <TextField name="targetDate" label={t("tasks.targetDate")} type="date" defaultValue={task?.targetDate ?? today} />
        {editing && (
          <SelectField
            name="status"
            label={t("common.status")}
            defaultValue={task?.status}
            options={(["PENDING", "IN_PROGRESS", "COMPLETED"] as const).map((s) => ({ value: s, label: t(`tasks.status.${s}`) }))}
          />
        )}
      </div>
    </ActionForm>
  );
}

// ---------------- Money ----------------

export function MoneyForm({ staff, today, now }: { staff: Staff[]; today: string; now: string }) {
  const { t, f } = useI18n();
  const [given, setGiven] = useState("");
  const [spent, setSpent] = useState("0");
  const g = rupeesToPaise(given);
  const s = rupeesToPaise(spent || "0");
  const preview = g !== null && s !== null && s <= g ? g - s : null;

  return (
    <ActionForm
      action={createMoneyAction}
      submitLabel={t("common.save")}
      submitIcon={<Save size={20} aria-hidden />}
      withRequestId
      testId="money-form"
      onSuccess={() => {
        setGiven("");
        setSpent("0");
      }}
    >
      <SelectField name="userId" label={t("common.user")} options={staffOptions(staff)} placeholder={t("common.selectUser")} />
      <AmountField name="amountGiven" label={t("money.amountGiven")} placeholder="1000" onChange={setGiven} />
      <AmountField name="amountSpent" label={t("money.amountSpent")} defaultValue="0" hint={t("money.spentHelp")} onChange={setSpent} />
      <p data-testid="remaining-preview" className="rounded-xl bg-terracotta-tint/70 px-4 py-3 text-xl font-bold text-terracotta-dark">
        {t("money.remainingPreview", { amount: preview === null ? "—" : f.inr(preview) })}
      </p>
      <TextField name="reason" label={t("common.reason")} placeholder={t("money.reasonPlaceholder")} maxLength={200} />
      <div className="grid grid-cols-2 gap-3">
        <TextField name="date" label={t("common.date")} type="date" defaultValue={today} />
        <TextField name="time" label={t("common.time")} type="time" defaultValue={now} />
      </div>
      <TextAreaField name="notes" label={t("common.notes")} maxLength={1000} />
    </ActionForm>
  );
}

export function MoneyUpdateForm({ record }: { record: { id: string; amountGiven: number; amountSpent: number; notes: string | null } }) {
  const { t, f } = useI18n();
  const [spent, setSpent] = useState(paiseToRupeeInput(record.amountSpent));
  const s = rupeesToPaise(spent || "0");
  const preview = s !== null && s <= record.amountGiven ? record.amountGiven - s : null;
  return (
    <ActionForm action={updateMoneyAction} submitLabel={t("common.save")} submitIcon={<Save size={20} aria-hidden />} resetOnSuccess={false} testId="money-update-form">
      <input type="hidden" name="id" value={record.id} />
      <p className="text-lg">
        {t("money.given")}: <strong className="text-forest">{f.inr(record.amountGiven)}</strong>
      </p>
      <AmountField name="amountSpent" label={t("money.amountSpent")} defaultValue={spent} onChange={setSpent} />
      <p data-testid="remaining-preview" className="rounded-xl bg-terracotta-tint/70 px-4 py-3 text-xl font-bold text-terracotta-dark">
        {t("money.remainingPreview", { amount: preview === null ? "—" : f.inr(preview) })}
      </p>
      <TextAreaField name="notes" label={t("common.notes")} defaultValue={record.notes ?? ""} maxLength={1000} />
    </ActionForm>
  );
}

// ---------------- Overtime ----------------

export function OvertimeForm({ staff, today }: { staff: Staff[]; today: string }) {
  const { t, f } = useI18n();
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const minutes = start && end ? minutesBetween(start, end) : null;
  return (
    <ActionForm
      action={createOvertimeAction}
      submitLabel={t("common.save")}
      submitIcon={<Save size={20} aria-hidden />}
      withRequestId
      testId="overtime-form"
      onSuccess={() => {
        setStart("");
        setEnd("");
      }}
    >
      <SelectField name="userId" label={t("common.user")} options={staffOptions(staff)} placeholder={t("common.selectUser")} />
      <TextField name="date" label={t("common.date")} type="date" defaultValue={today} />
      <div className="grid grid-cols-2 gap-3">
        <TextField name="startTime" label={t("ot.start")} type="time" onChange={setStart} />
        <TextField name="endTime" label={t("ot.end")} type="time" onChange={setEnd} />
      </div>
      <p data-testid="ot-preview" className="rounded-xl bg-olive-tint px-4 py-3 text-xl font-bold text-olive">
        {t("ot.total")}: {minutes ? f.duration(minutes) : "—"}
      </p>
      <TextField name="reason" label={t("common.reason")} placeholder={t("ot.reasonPlaceholder")} maxLength={300} />
      <TextAreaField name="notes" label={t("common.notes")} maxLength={1000} />
    </ActionForm>
  );
}

// ---------------- Users ----------------

export function UserForm({
  user,
}: {
  user?: { id: string; name: string; phone: string; role: "ADMIN" | "STAFF"; active: boolean; preferredLanguage: string };
}) {
  const { t } = useI18n();
  const editing = Boolean(user);
  return (
    <ActionForm
      action={editing ? updateUserAction : createUserAction}
      submitLabel={editing ? t("common.save") : t("users.add")}
      submitIcon={editing ? <Save size={20} aria-hidden /> : <UserPlus size={20} aria-hidden />}
      resetOnSuccess={!editing}
      testId="user-form"
    >
      {user && <input type="hidden" name="id" value={user.id} />}
      <TextField name="name" label={t("users.name")} defaultValue={user?.name} maxLength={80} autoComplete="off" />
      <TextField name="phone" label={t("login.phone")} type="tel" inputMode="tel" defaultValue={user?.phone} maxLength={14} autoComplete="off" />
      <SelectField
        name="role"
        label={t("users.role")}
        defaultValue={user?.role ?? "STAFF"}
        options={[
          { value: "STAFF", label: t("users.role.STAFF") },
          { value: "ADMIN", label: t("users.role.ADMIN") },
        ]}
      />
      <SelectField
        name="preferredLanguage"
        label={t("users.language")}
        defaultValue={user?.preferredLanguage ?? "mr"}
        options={LANGUAGES.map((l) => ({ value: l, label: LANGUAGE_NAMES[l] }))}
      />
      <TextField
        name="secret"
        label={editing ? t("users.newSecret") : t("users.secret")}
        hint={t("users.secretHelp")}
        type="password"
        autoComplete="new-password"
        maxLength={200}
      />
      {editing && <CheckboxField name="active" label={t("users.active")} defaultChecked={user?.active} />}
    </ActionForm>
  );
}

// ---------------- Attendance correction ----------------

export function AttendanceCorrection({ userId, date, current }: { userId: string; date: string; current: string }) {
  const { t } = useI18n();
  return (
    <ActionForm action={correctAttendanceAction} resetOnSuccess={false} showSuccess={false} className="!space-y-2">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="date" value={date} />
      <div className="grid grid-cols-2 gap-2">
        <SubmitButton
          name="status"
          value="PRESENT"
          size="md"
          variant={current === "PRESENT" ? "primary" : "secondary"}
          label={t("att.markPresent")}
          icon={<Check size={18} aria-hidden />}
        />
        <SubmitButton
          name="status"
          value="ABSENT"
          size="md"
          variant={current === "ABSENT" ? "danger" : "ghost"}
          label={t("att.markAbsent")}
          icon={<X size={18} aria-hidden />}
        />
      </div>
    </ActionForm>
  );
}
