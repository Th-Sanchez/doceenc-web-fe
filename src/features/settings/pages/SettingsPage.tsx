import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Save } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ApiError } from "@/api/problem";
import type { Settings } from "@/api/types";
import { useChangePassword } from "@/auth/session";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { fieldProps } from "@/components/ui/field-props";
import { Input } from "@/components/ui/input";
import { messages } from "@/i18n/messages";
import { FinancePillarNav } from "@/layout/PillarNav";
import { toInputText } from "@/lib/decimal";
import { applyServerError, type ServerErrorMapping } from "@/lib/form-errors";
import { useSettings, useUpdateSettings } from "../queries";
import { type SettingsFormInput, type SettingsFormValues, settingsSchema } from "../schemas";

const t = messages.settings;

const SERVER_ERRORS = {
  fields: {
    targetMarginRetail: "targetMarginRetail",
    targetMarginWholesale: "targetMarginWholesale",
    hourlyLaborRate: "hourlyLaborRate",
  },
} satisfies ServerErrorMapping<SettingsFormInput>;

const toDefaults = (settings: Settings): SettingsFormInput => ({
  targetMarginRetail: toInputText(settings.targetMarginRetail),
  targetMarginWholesale: toInputText(settings.targetMarginWholesale),
  hourlyLaborRate: toInputText(settings.hourlyLaborRate, 2),
});

function PercentInput({ id, error, ...rest }: { id: string; error?: string } & ComponentProps<typeof Input>) {
  return (
    <div className="relative">
      <Input
        inputMode="decimal"
        autoComplete="off"
        className="h-10 rounded-xl border-0 bg-[#efece6] pr-9 text-sm sm:h-[50px]"
        {...fieldProps(id, error)}
        {...rest}
      />
      <span aria-hidden className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
        {t.percentSuffix}
      </span>
    </div>
  );
}

function SettingsForm({ settings }: { settings: Settings }) {
  const update = useUpdateSettings();
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<SettingsFormInput, unknown, SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: toDefaults(settings),
  });

  const submit = handleSubmit((values) => {
    setFormError(null);
    setSaved(false);
    update.mutate(values, {
      onSuccess: (updated) => {
        reset(toDefaults(updated));
        setSaved(true);
      },
      onError: (error) => setFormError(applyServerError(error, setError, SERVER_ERRORS)),
    });
  });

  const clearSaved = { onChange: () => setSaved(false) };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <section className="flex flex-col gap-4 rounded-2xl border border-[#ece7e1] bg-card p-4 shadow-sm sm:gap-5 sm:p-5">
        <div>
          <h2 className="text-base font-semibold">{t.targetsTitle}</h2>
          <p className="text-xs text-muted-foreground">{t.targetsDescription}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          <Field id="targetMarginRetail" label={t.retail} hint={t.hint} required error={errors.targetMarginRetail?.message}>
            <PercentInput id="targetMarginRetail" error={errors.targetMarginRetail?.message} {...register("targetMarginRetail", clearSaved)} />
          </Field>
          <Field id="targetMarginWholesale" label={t.wholesale} hint={t.hint} required error={errors.targetMarginWholesale?.message}>
            <PercentInput id="targetMarginWholesale" error={errors.targetMarginWholesale?.message} {...register("targetMarginWholesale", clearSaved)} />
          </Field>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-[#ece7e1] bg-card p-4 shadow-sm sm:gap-5 sm:p-5">
        <div>
          <h2 className="text-base font-semibold">{t.laborTitle}</h2>
          <p className="text-xs text-muted-foreground">{t.laborDescription}</p>
        </div>

        <div className="sm:max-w-xs">
          <Field
            id="hourlyLaborRate"
            label={t.hourlyLaborRate}
            hint={t.hourlyLaborRateHint}
            required
            error={errors.hourlyLaborRate?.message}
          >
            <div className="relative">
              <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                R$
              </span>
              <Input
                inputMode="decimal"
                autoComplete="off"
                className="h-10 rounded-xl border-0 bg-[#efece6] pl-10 pr-12 text-sm sm:h-[50px]"
                {...fieldProps("hourlyLaborRate", errors.hourlyLaborRate?.message)}
                {...register("hourlyLaborRate", clearSaved)}
              />
              <span aria-hidden className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                {t.hourlySuffix}
              </span>
            </div>
          </Field>
        </div>

        <p className="text-xs text-muted-foreground">{t.affects}</p>
      </section>

      {formError && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {formError}
        </p>
      )}
      {saved && (
        <p role="status" className="text-sm font-medium text-[#2a6f52]">
          {t.saved}
        </p>
      )}

      <div className="flex sm:justify-end">
        <Button type="submit" disabled={!isDirty || update.isPending} className="h-12 w-full sm:w-auto">
          <Save aria-hidden className="size-4" />
          {update.isPending ? messages.form.saving : t.save}
        </Button>
      </div>
    </form>
  );
}

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, messages.validation.passwordRequired),
    newPassword: z
      .string()
      .min(12, t.password.minLength)
      .refine((value) => new TextEncoder().encode(value).length <= 72, t.password.maxBytes),
    confirmPassword: z.string().min(1, messages.validation.required),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: t.password.mismatch,
  });

type PasswordFormInput = z.input<typeof passwordSchema>;
type PasswordFormValues = z.output<typeof passwordSchema>;

const PASSWORD_SERVER_ERRORS = {
  fields: {
    currentPassword: "currentPassword",
    newPassword: "newPassword",
  },
} satisfies ServerErrorMapping<PasswordFormInput>;

function ChangePasswordCard() {
  const changePassword = useChangePassword();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<PasswordFormInput, unknown, PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const submit = handleSubmit(({ currentPassword, newPassword }) => {
    setFormError(null);
    changePassword.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => reset(),
        onError: (error) => {
          if (error instanceof ApiError && error.code === "INVALID_CREDENTIALS") {
            setError("currentPassword", { type: "server", message: t.password.wrongCurrent });
            return;
          }
          setFormError(applyServerError(error, setError, PASSWORD_SERVER_ERRORS));
        },
      },
    );
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-2xl border border-[#ece7e1] bg-card p-4 shadow-sm sm:gap-5 sm:p-5">
      <div>
        <h2 className="text-base font-semibold">{t.password.title}</h2>
        <p className="text-xs text-muted-foreground">{t.password.description}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
        <Field id="currentPassword" label={t.password.current} required error={errors.currentPassword?.message}>
          <Input
            type="password"
            autoComplete="current-password"
            className="h-10 rounded-xl border-0 bg-[#efece6] text-sm sm:h-[50px]"
            {...fieldProps("currentPassword", errors.currentPassword?.message)}
            {...register("currentPassword")}
          />
        </Field>
        <div className="hidden sm:block" />
        <Field id="newPassword" label={t.password.next} hint={t.password.hint} required error={errors.newPassword?.message}>
          <Input
            type="password"
            autoComplete="new-password"
            className="h-10 rounded-xl border-0 bg-[#efece6] text-sm sm:h-[50px]"
            {...fieldProps("newPassword", errors.newPassword?.message)}
            {...register("newPassword")}
          />
        </Field>
        <Field id="confirmPassword" label={t.password.confirm} required error={errors.confirmPassword?.message}>
          <Input
            type="password"
            autoComplete="new-password"
            className="h-10 rounded-xl border-0 bg-[#efece6] text-sm sm:h-[50px]"
            {...fieldProps("confirmPassword", errors.confirmPassword?.message)}
            {...register("confirmPassword")}
          />
        </Field>
      </div>

      {formError && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {formError}
        </p>
      )}

      <div className="flex sm:justify-end">
        <Button type="submit" variant="outline" disabled={changePassword.isPending} className="h-11 w-full sm:w-auto">
          <KeyRound aria-hidden className="size-4" />
          {changePassword.isPending ? t.password.submitting : t.password.submit}
        </Button>
      </div>
    </form>
  );
}

export function SettingsPage() {
  const query = useSettings();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 sm:gap-6">
      <FinancePillarNav />

      <header className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-bold lg:text-3xl">{t.title}</h1>
        <p className="text-sm text-muted-foreground">{t.subtitle}</p>
      </header>

      {query.isPending && <p role="status">{messages.loading}</p>}

      {query.isError && (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-xl border bg-card p-6">
          <p>{t.loadError}</p>
          <Button variant="outline" onClick={() => query.refetch()}>
            {t.retry}
          </Button>
        </div>
      )}

      {query.data && <SettingsForm settings={query.data} />}
      <ChangePasswordCard />
    </div>
  );
}