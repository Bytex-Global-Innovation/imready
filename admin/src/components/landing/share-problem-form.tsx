"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { whatsappDisplayNumber, whatsappUrl } from "@/constants/founder-landing";
import {
  BLOCKER_OPTIONS,
  EMPTY_SIGNUP,
  GOAL_OPTIONS,
  HEARD_FROM_OPTIONS,
  HELP_NEEDED_OPTIONS,
  PERSONA_OPTIONS,
  RUNNING_FOR_OPTIONS,
  TEAM_SIZE_OPTIONS,
  TIMELINE_OPTIONS,
  buildFounderMessage,
  validateStepOne,
  validateStepTwo,
  type Option,
  type SignupErrors,
  type SignupForm,
} from "@/constants/share-problem";

type Step = 1 | 2 | 3;

const SAVE_FAILED =
  "We couldn't save this just now. Check your connection and try again.";

const inputClass =
  "w-full rounded-lg border bg-[#f8faff] px-3 text-base text-[var(--landing-foreground)] outline-none transition-colors placeholder:text-[#8a94a8] focus:border-[var(--landing-primary)] focus:ring-3 focus:ring-[var(--landing-primary)]/20";

const primaryButtonClass =
  "flex h-12 w-full items-center justify-center rounded-lg bg-[var(--landing-primary)] px-5 text-base font-bold text-white transition-colors hover:bg-[var(--landing-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60";

function borderClass(error?: string) {
  return error ? "border-red-500" : "border-[#d5ddeb]";
}

class SaveError extends Error {
  constructor(
    message: string,
    readonly fields: SignupErrors = {}
  ) {
    super(message);
  }
}

async function save(method: "POST" | "PUT", path: string, body: object) {
  const base = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, "");
  let response: Response;
  try {
    response = await fetch(`${base}/landing/share-problem${path}`, {
      method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new SaveError(SAVE_FAILED);
  }

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const explained = response.status < 500 && result?.message;
    throw new SaveError(explained || SAVE_FAILED, result?.errors);
  }
  return result.data as { uuid: string };
}

export default function ShareProblemForm({ onExit }: { onExit: () => void }) {
  const formId = useId();
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<SignupForm>(EMPTY_SIGNUP);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [leadId, setLeadId] = useState<string>();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef<Step>(1);

  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    window.scrollTo({ top: 0, behavior: "auto" });
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const fieldId = (key: keyof SignupForm) => `${formId}-${key}`;

  function update(patch: Partial<SignupForm>) {
    setForm((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(patch)) delete next[key as keyof SignupForm];
      return next;
    });
  }

  function showErrors(next: SignupErrors) {
    setErrors(next);
    const first = Object.keys(next)[0] as keyof SignupForm | undefined;
    if (first) document.getElementById(fieldId(first))?.focus();
    return Boolean(first);
  }

  async function submit(
    event: React.FormEvent,
    validate: (form: SignupForm) => SignupErrors,
    send: () => Promise<void>
  ) {
    event.preventDefault();
    if (saving) return;
    setFormError("");
    if (showErrors(validate(form))) return;

    setSaving(true);
    try {
      await send();
    } catch (error) {
      if (!(error instanceof SaveError)) throw error;
      if (!showErrors(error.fields)) setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  const submitStepOne = (event: React.FormEvent) =>
    submit(event, validateStepOne, async () => {
      const lead = await save("POST", "", {
        uuid: leadId,
        name: form.name,
        company: form.company,
        role: form.role,
        phone: form.phone,
        persona: form.persona,
        goal: form.goal,
        heardFrom: form.heardFrom,
        heardFromOther: form.heardFromOther,
      });
      setLeadId(lead.uuid);
      setStep(2);
    });

  const submitStepTwo = (event: React.FormEvent) =>
    submit(event, validateStepTwo, async () => {
      await save("PUT", `/${leadId}`, {
        businessType: form.businessType,
        runningFor: form.runningFor,
        teamSize: form.teamSize,
        problem: form.problem,
        blocker: form.blocker,
        helpNeeded: form.helpNeeded,
        helpNeededOther: form.helpNeededOther,
        timeline: form.timeline,
      });
      setStep(3);
      // Same-tab navigation: a new tab opened after a request gets blocked.
      const href = whatsappUrl(buildFounderMessage(form));
      if (href) window.location.assign(href);
    });

  function goBack() {
    setErrors({});
    setFormError("");
    if (step === 1) onExit();
    else setStep(step === 2 ? 1 : 2);
  }

  const textProps = (key: keyof SignupForm) => ({
    id: fieldId(key),
    name: key,
    value: form[key] as string,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${fieldId(key)}-error` : undefined,
    onChange: (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) => update({ [key]: event.target.value }),
  });

  const alert = formError ? (
    <p
      role="alert"
      className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      {formError}
    </p>
  ) : null;

  return (
    <div className="mx-auto w-full max-w-lg">
      <button
        type="button"
        className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold underline underline-offset-4"
        onClick={goBack}
      >
        Back
      </button>

      <div className="mt-2 rounded-2xl border border-[var(--landing-border)] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="font-[family-name:var(--font-landing-display)] text-xl font-bold">
            <span className="text-[var(--landing-primary)]">Im</span>Ready
          </p>
          <p className="rounded-full bg-[#e6edfa] px-3 py-1 text-xs font-bold tracking-wide text-[var(--landing-primary)] uppercase">
            {step === 1
              ? "Step 1 of 3 · Free"
              : step === 2
                ? "Step 2 of 3"
                : "Step 3 of 3 · On WhatsApp"}
          </p>
        </div>

        <h1
          ref={headingRef}
          tabIndex={-1}
          className="mt-3 font-[family-name:var(--font-landing-display)] text-2xl leading-tight font-bold outline-none"
        >
          {step === 1
            ? "Get up to 3 working demos of your idea"
            : step === 2
              ? "Tell us a bit more"
              : "Your problem is saved"}
        </h1>

        {step === 1 ? (
          <form className="mt-2 space-y-4" onSubmit={submitStepOne} noValidate>
            <p className="rounded-lg bg-[#f1f5fe] px-3.5 py-3 text-base leading-relaxed">
              Tell us one problem in your business. Up to{" "}
              <Strong>3 student teams</Strong> each build a{" "}
              <Strong>working demo in 2–3 weeks</Strong>. You pick the one you
              like, or walk away.
            </p>
            <p className="text-sm text-[var(--landing-muted)]">
              Takes 1 minute. No payment now.
            </p>

            <Field id={fieldId("name")} label="Your name" required error={errors.name}>
              <input
                {...textProps("name")}
                autoComplete="name"
                placeholder="e.g. Priya Sharma"
                className={`${inputClass} h-11 ${borderClass(errors.name)}`}
              />
            </Field>
            <Field
              id={fieldId("company")}
              label="Business name"
              required
              error={errors.company}
            >
              <input
                {...textProps("company")}
                autoComplete="organization"
                placeholder="e.g. Glow Salon, Sunrise School"
                className={`${inputClass} h-11 ${borderClass(errors.company)}`}
              />
            </Field>
            <Field id={fieldId("role")} label="Your role" required error={errors.role}>
              <input
                {...textProps("role")}
                autoComplete="organization-title"
                placeholder="e.g. Owner, Director, Principal"
                className={`${inputClass} h-11 ${borderClass(errors.role)}`}
              />
            </Field>
            <Field
              id={fieldId("phone")}
              label="WhatsApp number"
              required
              error={errors.phone}
            >
              <input
                {...textProps("phone")}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+91 98xxx xxxxx"
                className={`${inputClass} h-11 ${borderClass(errors.phone)}`}
              />
            </Field>
            <Field
              id={fieldId("persona")}
              label="I'm a..."
              required
              error={errors.persona}
            >
              <Select
                {...textProps("persona")}
                options={PERSONA_OPTIONS}
                error={errors.persona}
              />
            </Field>
            <Field
              id={fieldId("goal")}
              label="I want to..."
              required
              error={errors.goal}
            >
              <Select
                {...textProps("goal")}
                options={GOAL_OPTIONS}
                error={errors.goal}
              />
            </Field>

            <div>
              <Chips
                id={fieldId("heardFrom")}
                label="How did you hear about us?"
                note="(optional)"
                options={HEARD_FROM_OPTIONS}
                selected={form.heardFrom ? [form.heardFrom] : []}
                clearable
                error={errors.heardFrom}
                onToggle={(id) =>
                  update({
                    heardFrom: form.heardFrom === id ? "" : id,
                    heardFromOther: "",
                  })
                }
              />
              <OtherInput
                {...textProps("heardFromOther")}
                label="Where did you hear about us?"
                placeholder="If Other, tell us where"
                error={errors.heardFromOther}
                onChange={(event) =>
                  update({
                    heardFromOther: event.target.value,
                    // Typing here means "Other", so the text is never dropped.
                    ...(event.target.value ? { heardFrom: "other" } : {}),
                  })
                }
              />
            </div>

            {alert}
            <div>
              <button type="submit" className={primaryButtonClass} disabled={saving}>
                {saving ? "Saving…" : "Yes, I'm interested"}
              </button>
              <p className="mt-2 text-sm leading-relaxed text-[var(--landing-muted)]">
                We&apos;ll WhatsApp you within 24 hours, only about this. No spam.
              </p>
            </div>
            <Contact lead="Questions?" showSite />
          </form>
        ) : null}

        {step === 2 ? (
          <form className="mt-2 space-y-4" onSubmit={submitStepTwo} noValidate>
            <p className="text-base leading-relaxed text-[var(--landing-muted)]">
              7 quick taps, about 2 minutes. Your name, business, role and
              WhatsApp are already filled in.
            </p>

            <Field
              id={fieldId("businessType")}
              label="What kind of business is it?"
              required
              error={errors.businessType}
            >
              <input
                {...textProps("businessType")}
                placeholder="e.g. School, coaching centre, clinic"
                className={`${inputClass} h-11 ${borderClass(errors.businessType)}`}
              />
            </Field>
            <Chips
              id={fieldId("runningFor")}
              label="How long has it been running?"
              required
              options={RUNNING_FOR_OPTIONS}
              selected={[form.runningFor]}
              error={errors.runningFor}
              onToggle={(id) => update({ runningFor: id })}
            />
            <Chips
              id={fieldId("teamSize")}
              label="How many people work there?"
              required
              options={TEAM_SIZE_OPTIONS}
              selected={[form.teamSize]}
              error={errors.teamSize}
              onToggle={(id) => update({ teamSize: id })}
            />
            <Field
              id={fieldId("problem")}
              label="Tell us about the problem"
              required
              error={errors.problem}
            >
              <textarea
                {...textProps("problem")}
                rows={3}
                placeholder="What happens today? Who does it, and what goes wrong?"
                className={`${inputClass} min-h-20 resize-y py-2.5 ${borderClass(errors.problem)}`}
              />
            </Field>
            <Chips
              id={fieldId("blocker")}
              label="What's stopping you from fixing it today?"
              required
              options={BLOCKER_OPTIONS}
              selected={[form.blocker]}
              error={errors.blocker}
              onToggle={(id) => update({ blocker: id })}
            />
            <div>
              <Chips
                id={fieldId("helpNeeded")}
                label="What would help most?"
                note="(pick any)"
                multiple
                options={HELP_NEEDED_OPTIONS}
                selected={form.helpNeeded}
                error={errors.helpNeeded}
                onToggle={(id) => {
                  const removing = form.helpNeeded.includes(id);
                  update({
                    helpNeeded: removing
                      ? form.helpNeeded.filter((item) => item !== id)
                      : [...form.helpNeeded, id],
                    ...(removing && id === "other" ? { helpNeededOther: "" } : {}),
                  });
                }}
              />
              <OtherInput
                {...textProps("helpNeededOther")}
                label="What do you need?"
                placeholder="If Other, describe what you need"
                error={errors.helpNeededOther}
                onChange={(event) =>
                  update({
                    helpNeededOther: event.target.value,
                    ...(event.target.value && !form.helpNeeded.includes("other")
                      ? { helpNeeded: [...form.helpNeeded, "other"] }
                      : {}),
                  })
                }
              />
            </div>
            <Chips
              id={fieldId("timeline")}
              label="How soon do you want this problem solved?"
              required
              hint="Demos take 2–3 weeks once you reserve."
              options={TIMELINE_OPTIONS}
              selected={[form.timeline]}
              error={errors.timeline}
              onToggle={(id) => update({ timeline: id })}
            />

            {alert}
            <div>
              <button type="submit" className={primaryButtonClass} disabled={saving}>
                {saving ? "Sending…" : "Send to ImReady"}
              </button>
              <p className="mt-2 text-sm leading-relaxed text-[var(--landing-muted)]">
                We review every problem and reply on WhatsApp within 2 working
                days to say if it&apos;s a fit.
              </p>
            </div>
            <Contact lead="Need help?" />
          </form>
        ) : null}

        {step === 3 ? (
          <div className="mt-2 space-y-4">
            <p className="text-base leading-relaxed text-[var(--landing-muted)]">
              WhatsApp is opening with your message ready. Press send there to
              finish. If nothing opened, use the button below.
            </p>
            <a
              href={whatsappUrl(buildFounderMessage(form)) ?? undefined}
              className={primaryButtonClass}
            >
              Open WhatsApp
            </a>
            <Contact lead="Need help?" />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Strong({ children }: { children: React.ReactNode }) {
  return (
    <strong className="font-bold text-[var(--landing-primary)]">{children}</strong>
  );
}

function Required() {
  return (
    <span className="text-red-600" aria-hidden>
      {"\u00a0*"}
    </span>
  );
}

function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700">
      {error}
    </p>
  );
}

function Field({
  id,
  label,
  required,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
        {required ? <Required /> : null}
      </label>
      {children}
      <FieldError id={id} error={error} />
    </div>
  );
}

function Select({
  options,
  error,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  options: readonly Option[];
  error?: string;
}) {
  return (
    <div className="relative">
      <select
        {...props}
        className={`${inputClass} h-11 cursor-pointer appearance-none truncate pr-10 ${borderClass(error)} ${
          // Important, because inputClass already sets a text colour.
          props.value ? "" : "text-[#8a94a8]!"
        }`}
      >
        <option value="" disabled>
          Select one
        </option>
        {options.map((option) => (
          <option
            key={option.id}
            value={option.id}
            className="text-[var(--landing-foreground)]"
          >
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-[var(--landing-muted)]"
        aria-hidden
      />
    </div>
  );
}

function OtherInput({
  label,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  error?: string;
}) {
  return (
    <>
      <input
        {...props}
        aria-label={label}
        className={`${inputClass} mt-2 h-11 ${borderClass(error)}`}
      />
      <FieldError id={props.id} error={error} />
    </>
  );
}

function Chips({
  id,
  label,
  note,
  hint,
  required,
  multiple,
  clearable,
  options,
  selected,
  error,
  onToggle,
}: {
  id: string;
  label: string;
  note?: string;
  hint?: string;
  required?: boolean;
  multiple?: boolean;
  /** Lets a chosen radio chip be tapped again to clear it. */
  clearable?: boolean;
  options: readonly Option[];
  selected: string[];
  error?: string;
  onToggle: (id: string) => void;
}) {
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="text-sm font-semibold">
        {label}
        {required ? <Required /> : null}
        {note ? (
          <span className="font-normal text-[var(--landing-muted)]"> {note}</span>
        ) : null}
      </legend>
      {hint ? (
        <p className="mt-0.5 text-sm text-[var(--landing-muted)]">{hint}</p>
      ) : null}
      <div className="mt-2 flex flex-wrap gap-x-1.5 gap-y-2">
        {options.map((option, index) => {
          const checked = selected.includes(option.id);
          return (
            <label key={option.id} className="relative cursor-pointer">
              <input
                // The first chip takes focus when this question has an error.
                id={index === 0 ? id : undefined}
                type={multiple ? "checkbox" : "radio"}
                name={id}
                checked={checked}
                className="peer sr-only"
                onChange={() => onToggle(option.id)}
                onClick={
                  clearable && checked ? () => onToggle(option.id) : undefined
                }
              />
              <span
                className={`inline-flex min-h-8 items-center rounded-full border px-3 text-[13px] transition-colors peer-focus-visible:ring-3 peer-focus-visible:ring-[var(--landing-primary)]/30 ${
                  checked
                    ? "border-[var(--landing-primary)] bg-[var(--landing-primary)] text-white"
                    : `${borderClass(error)} bg-white hover:bg-[#f1f5fe]`
                }`}
              >
                {option.label}
              </span>
            </label>
          );
        })}
      </div>
      <FieldError id={id} error={error} />
    </fieldset>
  );
}

function Contact({ lead, showSite }: { lead: string; showSite?: boolean }) {
  const href = whatsappUrl();
  const number = whatsappDisplayNumber();
  if (!href || !number) return null;
  return (
    <div className="border-t border-[var(--landing-border)] pt-3 text-[13px] leading-relaxed text-[var(--landing-muted)]">
      <p>
        {lead}{" "}
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[var(--landing-primary)] hover:underline"
        >
          WhatsApp us
          <span className="sr-only"> (opens in a new tab)</span>
        </a>{" "}
        · Call{" "}
        <a
          href={`tel:${number.replace(/\s/g, "")}`}
          className="whitespace-nowrap hover:underline"
        >
          {number}
        </a>
      </p>
      {showSite ? <p>imready.in</p> : null}
    </div>
  );
}
