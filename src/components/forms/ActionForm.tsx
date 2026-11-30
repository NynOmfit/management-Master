"use client";

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { createContext, startTransition, useActionState, useContext, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useI18n } from "@/components/I18nProvider";
import { buttonClass } from "@/components/ui/Button";
import type { MessageKey } from "@/i18n";
import { initialFormState, type FieldErrors, type FormState } from "@/lib/validation";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

const FieldErrorContext = createContext<FieldErrors>({});
const PendingContext = createContext(false);
export const useFieldError = (name: string): MessageKey | undefined => useContext(FieldErrorContext)[name];

function newRequestId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
        (Number(c) ^ (Math.random() * 16) >> (Number(c) / 4)).toString(16),
      );
}

/**
 * A form wired to a server action:
 * - shows a clear success or error message in the chosen language
 * - disables its button while saving (no double submits)
 * - sends a one-time requestId so a repeated submit cannot save twice
 * - clears itself after a successful save (optional)
 */
export function ActionForm({
  action,
  children,
  submitLabel,
  submitIcon,
  submitVariant = "primary",
  submitSize = "lg",
  resetOnSuccess = true,
  withRequestId = false,
  showSuccess = true,
  className = "",
  onSuccess,
  testId,
}: {
  action: Action;
  children?: ReactNode;
  submitLabel?: string;
  submitIcon?: ReactNode;
  submitVariant?: "primary" | "accent" | "secondary" | "danger" | "ghost";
  submitSize?: "md" | "lg" | "xl";
  resetOnSuccess?: boolean;
  withRequestId?: boolean;
  showSuccess?: boolean;
  className?: string;
  onSuccess?: () => void;
  testId?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialFormState);
  const [requestId, setRequestId] = useState<string>("");
  const formRef = useRef<HTMLFormElement>(null);
  const lastDone = useRef<number | undefined>(undefined);

  // The id is created in the browser after the page loads (not during server rendering).
  useEffect(() => setRequestId(newRequestId()), []);

  useEffect(() => {
    if (state.ok && state.done && state.done !== lastDone.current) {
      lastDone.current = state.done;
      if (resetOnSuccess) formRef.current?.reset();
      if (withRequestId) setRequestId(newRequestId());
      onSuccess?.();
    }
  }, [state, resetOnSuccess, withRequestId, onSuccess]);

  // Submit ourselves so React does not clear the fields when there is a mistake to fix.
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return; // a second tap while saving does nothing
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
    const data = new FormData(event.currentTarget, submitter);
    startTransition(() => formAction(data));
  };

  return (
    <PendingContext.Provider value={pending}>
    <FieldErrorContext.Provider value={state.ok ? {} : state.fieldErrors ?? {}}>
      <form ref={formRef} action={formAction} onSubmit={onSubmit} className={`space-y-4 ${className}`} noValidate data-testid={testId}>
        {withRequestId && <input type="hidden" name="requestId" value={requestId} />}
        {children}
        {(showSuccess || !state.ok) && <FormMessage state={state} />}
        {submitLabel && (
          <SubmitButton label={submitLabel} icon={submitIcon} variant={submitVariant} size={submitSize} disabled={withRequestId && !requestId} />
        )}
      </form>
    </FieldErrorContext.Provider>
    </PendingContext.Provider>
  );
}

export function SubmitButton({
  label,
  icon,
  variant = "primary",
  size = "lg",
  disabled,
  name,
  value,
  full = true,
}: {
  label: string;
  icon?: ReactNode;
  variant?: "primary" | "accent" | "secondary" | "danger" | "ghost";
  size?: "md" | "lg" | "xl";
  disabled?: boolean;
  name?: string;
  value?: string;
  full?: boolean;
}) {
  const pending = useContext(PendingContext);
  const { t } = useI18n();
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending || disabled}
      aria-busy={pending}
      className={buttonClass(variant, size, full ? "w-full" : "")}
    >
      {pending ? <Loader2 className="animate-spin" size={22} aria-hidden /> : icon}
      <span>{pending ? t("common.saving") : label}</span>
    </button>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  const { t } = useI18n();
  if (!state.message) return null;
  if (state.ok) {
    return (
      <p role="status" data-testid="form-message" className="flex items-start gap-2 rounded-xl border border-forest/30 bg-forest-tint px-4 py-3 text-lg text-forest animate-fade-in transition-all">
        <CheckCircle2 className="mt-0.5 shrink-0" size={22} aria-hidden />
        {t(state.message)}
      </p>
    );
  }
  return (
    <p role="alert" data-testid="form-message" className="flex items-start gap-2 rounded-xl border border-rust/30 bg-rust-tint px-4 py-3 text-lg text-rust animate-fade-in transition-all">
      <AlertCircle className="mt-0.5 shrink-0" size={22} aria-hidden />
      {t(state.message)}
    </p>
  );
}

// ---------------- fields ----------------

function FieldShell({ name, label, hint, children, id }: { name: string; label: string; hint?: string; children: ReactNode; id: string }) {
  const error = useFieldError(name);
  const { t } = useI18n();
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-sm text-bark">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-base font-medium text-rust">
          <AlertCircle size={18} aria-hidden /> {t(error)}
        </p>
      )}
    </div>
  );
}

type InputProps = {
  name: string;
  label: string;
  hint?: string;
  defaultValue?: string;
  value?: string;
  placeholder?: string;
  required?: boolean;
  type?: "text" | "tel" | "date" | "time" | "password";
  inputMode?: "text" | "numeric" | "decimal" | "tel";
  maxLength?: number;
  autoComplete?: string;
  min?: string;
  max?: string;
  onChange?: (value: string) => void;
  prefix?: string;
};

export function TextField(props: InputProps) {
  const { name, label, hint, type = "text", prefix, onChange, ...rest } = props;
  const id = useId();
  const error = useFieldError(name);
  return (
    <FieldShell name={name} label={label} hint={hint} id={id}>
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-bark">{prefix}</span>}
        <input
          id={id}
          name={name}
          type={type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`input ${error ? "input-error" : ""} ${prefix ? "pl-9" : ""}`}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
          {...rest}
        />
      </div>
    </FieldShell>
  );
}

export function AmountField(props: Omit<InputProps, "type" | "inputMode" | "prefix">) {
  return <TextField {...props} type="text" inputMode="decimal" prefix="₹" autoComplete="off" />;
}

export function TextAreaField({ name, label, hint, defaultValue, value, placeholder, maxLength, onChange }: Omit<InputProps, "type">) {
  const id = useId();
  const error = useFieldError(name);
  return (
    <FieldShell name={name} label={label} hint={hint} id={id}>
      <textarea
        id={id}
        name={name}
        rows={3}
        defaultValue={defaultValue}
        value={value}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        placeholder={placeholder}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        className={`input min-h-24 ${error ? "input-error" : ""}`}
      />
    </FieldShell>
  );
}

export function SelectField({
  name,
  label,
  hint,
  defaultValue,
  options,
  placeholder,
}: {
  name: string;
  label: string;
  hint?: string;
  defaultValue?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}) {
  const id = useId();
  const error = useFieldError(name);
  return (
    <FieldShell name={name} label={label} hint={hint} id={id}>
      <select
        id={id}
        name={name}
        defaultValue={defaultValue ?? ""}
        aria-invalid={Boolean(error)}
        className={`input appearance-none bg-[length:20px] bg-[right_1rem_center] bg-no-repeat pr-10 ${error ? "input-error" : ""}`}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236E5F55' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        }}
      >
        {placeholder !== undefined && (
          <option value="" disabled={false}>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function CheckboxField({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 border-sand-deep bg-linen px-4 py-2 text-lg">
      <input id={id} type="checkbox" name={name} defaultChecked={defaultChecked} className="h-6 w-6 accent-forest" />
      {label}
    </label>
  );
}
