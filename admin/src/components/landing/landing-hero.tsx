"use client";

import { useId, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Building2,
  Layers,
  Lock,
  Phone,
  Rocket,
  User,
  Users,
  Zap,
} from "lucide-react";
import {
  HERO,
  SOLUTION_TYPES,
  buildLaunchMessage,
  validateLaunchProblem,
  validateLaunchRequest,
  whatsappUrl,
  type LaunchRequest,
} from "@/constants/founder-landing";

const POINT_ICONS = [Rocket, Users, Zap];

type HeroForm = LaunchRequest;

const EMPTY: HeroForm = {
  name: "",
  company: "",
  phone: "",
  problem: "",
  solutionType: "",
};

const SAVE_FAILED =
  "We couldn't save this just now. Check your connection and try again.";

/** Resolves to null once saved, or to the error to show. */
async function saveLaunchRequest(
  form: HeroForm
): Promise<{ message: string; canSkip: boolean } | null> {
  const base = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, "");
  try {
    const response = await fetch(`${base}/landing/launch-request`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
      signal: AbortSignal.timeout(15000),
    });
    if (response.ok) return null;
    const result = await response.json().catch(() => null);
    const explained = response.status < 500 && result?.message;
    return {
      message: explained || SAVE_FAILED,
      canSkip: response.status !== 400,
    };
  } catch {
    return { message: SAVE_FAILED, canSkip: true };
  }
}

export default function LandingHero() {
  const formId = useId();
  const [step, setStep] = useState<1 | 2>(1);
  const [form, setForm] = useState<HeroForm>(EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [fallbackHref, setFallbackHref] = useState<string | null>(null);
  const [savedKey, setSavedKey] = useState("");

  function clearError() {
    setError("");
    setFallbackHref(null);
  }

  function update(patch: Partial<HeroForm>) {
    setForm((prev) => ({ ...prev, ...patch }));
    clearError();
  }

  function submitStepOne(event: React.FormEvent) {
    event.preventDefault();
    const nextError = validateLaunchProblem(form.problem);
    if (nextError) {
      setError(nextError);
      return;
    }
    setStep(2);
  }

  async function submitStepTwo(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    clearError();
    const nextError = validateLaunchRequest(form);
    if (nextError) {
      setError(nextError);
      return;
    }

    const href = whatsappUrl(buildLaunchMessage(form));
    if (!href) {
      setError("WhatsApp is unavailable right now. Please try again later.");
      return;
    }

    // Coming back from WhatsApp and resubmitting the same answers saves once.
    const key = JSON.stringify(form);
    if (key !== savedKey) {
      setSaving(true);
      const failure = await saveLaunchRequest(form);
      setSaving(false);
      if (failure) {
        setError(failure.message);
        if (failure.canSkip) setFallbackHref(href);
        return;
      }
      setSavedKey(key);
    }
    window.location.assign(href);
  }

  const fieldClass =
    "relative mb-3 rounded-lg border border-[#cbd5e1] bg-white py-1 pr-3 pl-10 focus-within:border-[var(--landing-primary)] focus-within:shadow-[0_0_0_3px_rgba(21,58,117,.12)]";

  return (
    <section
      aria-labelledby="page-title"
      className="relative overflow-hidden bg-[radial-gradient(ellipse_at_60%_0%,rgba(21,58,117,.09),transparent_55%),var(--landing-bg)] py-8 sm:py-12"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-6 px-5 sm:px-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(180px,0.72fr)_minmax(300px,345px)] lg:gap-x-3">
        <div className="relative z-[2] lg:col-start-1 lg:row-start-1">
            <h1
              id="page-title"
              className="font-[family-name:var(--font-landing-display)] text-[clamp(2rem,3.4vw,2.55rem)] leading-[1.12] font-bold tracking-[-0.03em]"
            >
              <span className="block lg:whitespace-nowrap">{HERO.headline[0]}</span>
              <span className="block lg:whitespace-nowrap">
                problem into a{" "}
                <span className="underline decoration-[#b9c9e5] decoration-4 underline-offset-[5px]">
                  working
                </span>
              </span>
              <span className="block lg:whitespace-nowrap">{HERO.headline[2]}</span>
            </h1>
            <p className="mt-5 max-w-[36ch] text-base leading-relaxed text-[var(--landing-muted)] sm:text-lg lg:text-[17px]">
              {HERO.sub}{" "}
              <strong className="inline-block rounded-md bg-[var(--landing-primary)] px-[7px] font-semibold text-white">
                validate
              </strong>{" "}
              and build your solution.
            </p>
        </div>

          <Image
            src="/hero-students.jpg"
            alt="Student team working together on a laptop"
            width={590}
            height={698}
            priority
            className="mx-auto h-auto w-full max-w-[360px] rounded-2xl object-contain lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-none lg:[mask-image:linear-gradient(to_right,transparent_0%,#000_12%,#000_94%,transparent_100%)]"
          />

        <div className="grid grid-cols-3 gap-3 border-t border-[var(--landing-border)] pt-5 lg:col-start-1 lg:row-start-2 lg:border-0 lg:pt-2">
          {HERO.points.map((point, index) => {
            const Icon = POINT_ICONS[index];
            return (
              <div
                key={point.title}
                className="flex flex-col items-center gap-2 text-center sm:items-start sm:text-left xl:items-start"
              >
                <span className="inline-flex size-9 items-center justify-center rounded-[10px] bg-[#edf2fa] text-[var(--landing-primary)]">
                  <Icon className="size-5" aria-hidden />
                </span>
                <p className="text-xs leading-snug font-semibold sm:text-[13px]">
                  {point.title}
                  <br />
                  {point.detail}
                </p>
              </div>
            );
          })}
        </div>

        <aside
          id="register"
          aria-labelledby="form-title"
          className="relative z-[3] scroll-mt-24 rounded-2xl border border-[var(--landing-border)] border-t-2 border-t-[var(--landing-primary)] bg-white p-5 shadow-sm sm:p-6 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:self-center"
        >
          <h2
            id="form-title"
            className="font-[family-name:var(--font-landing-display)] text-2xl font-medium tracking-tight text-[var(--landing-primary)]"
          >
            {HERO.formTitle}
          </h2>
          <p className="mt-1.5 mb-5 text-sm leading-relaxed text-[var(--landing-muted)]">
            {HERO.formSub}
          </p>

          {step === 1 ? (
            <form onSubmit={submitStepOne} noValidate>
              <div className={fieldClass}>
                <Layers
                  className="pointer-events-none absolute top-3.5 left-3 size-[17px] text-[var(--landing-muted)]"
                  aria-hidden
                />
                <label
                  htmlFor={`${formId}-problem`}
                  className="block text-sm font-medium"
                >
                  Your project requirement
                </label>
                <textarea
                  id={`${formId}-problem`}
                  name="project_requirement"
                  required
                  rows={4}
                  maxLength={1000}
                  value={form.problem}
                  placeholder="(e.g. AI for hiring, inventory automation, customer app, data analytics etc.)"
                  className="mt-1 block min-h-24 w-full resize-y border-0 bg-transparent py-1 text-sm leading-relaxed outline-none placeholder:text-[var(--landing-muted)]"
                  onChange={(event) => update({ problem: event.target.value })}
                />
              </div>
              {error ? (
                <p role="alert" className="mb-2 text-sm text-red-700">
                  {error}
                </p>
              ) : null}
              <button
                type="submit"
                className="mt-1.5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--landing-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--landing-primary-hover)]"
              >
                Submit your problem
                <ArrowRight className="size-4" aria-hidden />
              </button>
            </form>
          ) : (
            <form onSubmit={submitStepTwo} noValidate>
              <div className={fieldClass}>
                <User
                  className="pointer-events-none absolute top-3.5 left-3 size-[17px] text-[var(--landing-muted)]"
                  aria-hidden
                />
                <label
                  htmlFor={`${formId}-name`}
                  className="block text-sm font-medium"
                >
                  Your name
                </label>
                <input
                  id={`${formId}-name`}
                  name="customer_name"
                  autoComplete="name"
                  maxLength={120}
                  value={form.name}
                  className="block h-8 w-full border-0 bg-transparent text-sm outline-none"
                  onChange={(event) => update({ name: event.target.value })}
                />
              </div>
              <div className={fieldClass}>
                <Phone
                  className="pointer-events-none absolute top-3.5 left-3 size-[17px] text-[var(--landing-muted)]"
                  aria-hidden
                />
                <label
                  htmlFor={`${formId}-phone`}
                  className="block text-sm font-medium"
                >
                  Mobile number
                </label>
                <input
                  id={`${formId}-phone`}
                  name="mobile_number"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  value={form.phone}
                  className="block h-8 w-full border-0 bg-transparent text-sm outline-none placeholder:text-[var(--landing-muted)]"
                  onChange={(event) => update({ phone: event.target.value })}
                />
              </div>
              <div className={fieldClass}>
                <Building2
                  className="pointer-events-none absolute top-3.5 left-3 size-[17px] text-[var(--landing-muted)]"
                  aria-hidden
                />
                <label
                  htmlFor={`${formId}-company`}
                  className="block text-sm font-medium"
                >
                  Organisation name
                </label>
                <input
                  id={`${formId}-company`}
                  name="business_name"
                  autoComplete="organization"
                  maxLength={200}
                  value={form.company}
                  className="block h-8 w-full border-0 bg-transparent text-sm outline-none"
                  onChange={(event) => update({ company: event.target.value })}
                />
              </div>
              <div className={fieldClass}>
                <Layers
                  className="pointer-events-none absolute top-3.5 left-3 size-[17px] text-[var(--landing-muted)]"
                  aria-hidden
                />
                <label
                  htmlFor={`${formId}-type`}
                  className="block text-sm font-medium"
                >
                  Type of solution
                </label>
                <select
                  id={`${formId}-type`}
                  name="solution_type"
                  value={form.solutionType}
                  className="block h-8 w-full border-0 bg-transparent text-sm outline-none"
                  onChange={(event) =>
                    update({ solutionType: event.target.value })
                  }
                >
                  <option value="">Select a type</option>
                  {SOLUTION_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              {error ? (
                <p role="alert" className="mb-2 text-sm text-red-700">
                  {error}
                </p>
              ) : null}
              {fallbackHref ? (
                <a
                  href={fallbackHref}
                  className="mb-2 block text-sm font-medium text-[var(--landing-primary)] underline underline-offset-4"
                >
                  Send on WhatsApp anyway
                </a>
              ) : null}
              <button
                type="submit"
                disabled={saving}
                className="mt-1.5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--landing-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--landing-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Submitting…" : "Submit"}
                <ArrowRight className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                disabled={saving}
                className="mt-3 text-sm font-medium text-[var(--landing-primary)] underline-offset-4 hover:underline"
                onClick={() => {
                  clearError();
                  setStep(1);
                }}
              >
                ← Back
              </button>
            </form>
          )}

          <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-[var(--landing-muted)]">
            <Lock className="mt-0.5 size-[15px] shrink-0" aria-hidden />
            <span>{HERO.formNote}</span>
          </p>
        </aside>
      </div>
    </section>
  );
}
