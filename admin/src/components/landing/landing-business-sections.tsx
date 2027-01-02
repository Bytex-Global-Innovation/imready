"use client";

import {
  ArrowRight,
  ChevronRight,
  Crosshair,
  FileText,
  Search,
  FlaskConical,
  GraduationCap,
  Monitor,
  Rocket,
  Shield,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  BENEFITS,
  BUSINESS_HOW,
  BUSINESS_WHY,
  FINAL_CTA,
  NEXT_STEP,
  SITE,
  whatsappUrl,
} from "@/constants/founder-landing";
import { trackClick } from "@/components/landing/landing-analytics";
import { goToSection } from "@/components/landing/landing-scroll";
import WhatsAppIcon from "@/components/landing/whatsapp-icon";

const BENEFIT_ICONS = [Target, FlaskConical, Monitor, GraduationCap];
const STEP_ICONS = [FileText, Search, Crosshair, Monitor];
const WHY_ICONS = [GraduationCap, Rocket, Shield, TrendingUp];

export function LandingBenefits() {
  return (
    <section
      id="benefits"
      aria-labelledby="benefits-title"
      className="border-t border-[var(--landing-border)] py-12 sm:py-14"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <h2
          id="benefits-title"
          className="text-center font-[family-name:var(--font-landing-display)] text-3xl font-medium tracking-tight sm:text-4xl"
        >
          A low-risk way to explore, test and build your idea
        </h2>
        <div className="mt-8 grid grid-cols-2 rounded-2xl border border-[var(--landing-border)] bg-white shadow-sm md:grid-cols-4 md:px-3 md:py-8">
          {BENEFITS.map((item, index) => {
            const Icon = BENEFIT_ICONS[index];
            return (
              <div
                key={item.title}
                className={`px-3 py-5 text-center md:border-l md:border-[var(--landing-border)] md:px-4 md:py-0 ${
                  index === 0 ? "md:border-l-0" : ""
                } ${index < 2 ? "border-b border-[var(--landing-border)] md:border-b-0" : ""} ${
                  index % 2 === 1 ? "border-l border-[var(--landing-border)] md:border-l" : ""
                }`}
              >
                <span className="mx-auto inline-flex size-12 items-center justify-center rounded-xl bg-[#edf2fa] text-[var(--landing-primary)]">
                  <Icon className="size-6" aria-hidden />
                </span>
                <p className="mt-3 text-sm leading-snug font-medium sm:text-base">
                  {item.title}
                  <br />
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function LandingBusinessHow() {
  return (
    <section
      id="how"
      aria-labelledby="how-title"
      className="border-t border-[var(--landing-border)] py-14 sm:py-16"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="mb-9 flex flex-wrap items-center justify-between gap-4">
          <h2
            id="how-title"
            className="font-[family-name:var(--font-landing-display)] text-3xl font-medium tracking-tight sm:text-4xl"
          >
            {BUSINESS_HOW.title}
          </h2>
          <p className="rounded-full border border-[var(--landing-border)] bg-white px-4 py-1.5 text-[13px] font-medium text-[var(--landing-primary)] shadow-sm">
            {BUSINESS_HOW.badge}
          </p>
        </div>
        <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {BUSINESS_HOW.steps.map((step, index) => {
            const Icon = STEP_ICONS[index];
            return (
            <li key={step.title} className="relative border-t border-[var(--landing-border)] pt-4">
              <Icon className="mb-4 size-7 text-[var(--landing-primary)]" aria-hidden />
              {index < BUSINESS_HOW.steps.length - 1 ? (
                <ChevronRight
                  className="absolute top-1/2 -right-5 hidden size-4 -translate-y-1/2 text-[var(--landing-muted)] lg:block"
                  aria-hidden
                />
              ) : null}
              <h3 className="flex items-start gap-2.5 font-[family-name:var(--font-landing-display)] text-lg leading-snug font-medium">
                <span className="inline-flex size-6 shrink-0 items-center justify-center bg-[var(--landing-foreground)] text-xs font-semibold text-white">
                  {index + 1}
                </span>
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--landing-muted)] lg:ml-[34px]">
                {step.body}
              </p>
            </li>
            );
          })}
        </ol>
        <p className="mt-6 rounded-r-[10px] border-l-[3px] border-[var(--landing-primary)] bg-[var(--landing-bg)] px-4 py-3.5 text-sm leading-relaxed text-[var(--landing-muted)]">
          {BUSINESS_HOW.note}
        </p>
      </div>
    </section>
  );
}

export function LandingNextStep() {
  return (
    <section
      id="next-step"
      aria-labelledby="next-title"
      className="border-t border-[var(--landing-border)] py-14 sm:py-16"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="grid items-center gap-8 rounded-2xl border border-[var(--landing-border)] bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-[1.2fr_1fr_auto]">
          <div>
            <p className="text-[11px] font-extrabold tracking-[0.16em] text-[var(--landing-primary)] uppercase">
              {NEXT_STEP.eyebrow}
            </p>
            <h2
              id="next-title"
              className="mt-2 font-[family-name:var(--font-landing-display)] text-3xl font-medium tracking-tight"
            >
              {NEXT_STEP.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--landing-muted)]">
              {NEXT_STEP.body}
            </p>
          </div>
          <ul className="space-y-3 text-sm leading-relaxed">
            {NEXT_STEP.points.map((point) => (
              <li key={point} className="flex gap-2">
                <span aria-hidden className="font-semibold text-[var(--landing-primary)]">
                  ✓
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <a
            href="#register"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--landing-primary)] px-5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[var(--landing-primary-hover)]"
            onClick={(event) => {
              event.preventDefault();
              goToSection("#register");
            }}
          >
            Submit your problem
            <ArrowRight className="size-4" aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}

export function LandingBusinessWhy() {
  return (
    <section
      id="why"
      aria-labelledby="why-title"
      className="border-t border-[var(--landing-border)] py-14 sm:py-16"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <h2
          id="why-title"
          className="font-[family-name:var(--font-landing-display)] text-3xl font-medium tracking-tight sm:text-4xl"
        >
          Why Businesses Work with ImReady
        </h2>
        <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
          {BUSINESS_WHY.map((item, index) => {
            const Icon = WHY_ICONS[index];
            return (
              <div key={item.title} className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#edf2fa] text-[var(--landing-primary)]">
                  <Icon className="size-5" aria-hidden />
                </span>
                <p className="text-sm leading-snug font-medium">
                  {item.title}
                  <br />
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function LandingWhatsAppCta() {
  const href = whatsappUrl(SITE.businessChat);
  if (!href) return null;

  return (
    <section aria-labelledby="cta-title" className="pb-14">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[var(--landing-foreground)] px-6 py-8 text-white sm:px-10 lg:flex-row lg:items-center">
          <div>
            <h2
              id="cta-title"
              className="font-[family-name:var(--font-landing-display)] text-2xl font-medium tracking-tight sm:text-3xl"
            >
              {FINAL_CTA.title}
            </h2>
            <p className="mt-2 text-white/90">{FINAL_CTA.body}</p>
          </div>
          <a
            href={href}
            onClick={() => trackClick("whatsapp", "final-cta")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-white/30 bg-white px-5 text-sm font-semibold whitespace-nowrap text-[var(--landing-foreground)] sm:w-auto"
          >
            <WhatsAppIcon className="size-5" />
            Chat on WhatsApp
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
