"use client";

import { useEffect, useState } from "react";
import {
  SITE,
  whatsappUrl,
} from "@/constants/founder-landing";
import {
  LandingBenefits,
  LandingBusinessHow,
  LandingBusinessWhy,
  LandingNextStep,
  LandingWhatsAppCta,
} from "@/components/landing/landing-business-sections";
import LandingCaseStudies from "@/components/landing/landing-case-studies";
import { trackClick } from "@/components/landing/landing-analytics";
import LandingFaq from "@/components/landing/landing-faq";
import LandingHeader from "@/components/landing/landing-header";
import LandingHero from "@/components/landing/landing-hero";
import ShareProblemForm from "@/components/landing/share-problem-form";

function useHash() {
  const [hash, setHash] = useState("");

  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  return [hash, setHash] as const;
}

function exitShareProblem(setHash: (value: string) => void) {
  const clearShareHash = () => {
    const next = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, "", next);
    setHash("");
  };

  // history.back() (-1) matches the browser back button. If that lands on
  // /login-admin or leaves us on the form, fall back to the landing without hash.
  const shareHash = `#${SITE.shareProblemHash}`;
  window.history.back();
  window.setTimeout(() => {
    if (window.location.pathname.includes("/login-admin")) {
      window.history.replaceState(null, "", "/");
      setHash("");
      return;
    }
    if (window.location.hash === shareHash) {
      clearShareHash();
    }
  }, 50);
}

export default function FounderLandingPage() {
  const [hash, setHash] = useHash();
  const shareMode =
    SITE.shareProblemEnabled && hash === `#${SITE.shareProblemHash}`;
  const year = new Date().getFullYear();
  const whatsapp = whatsappUrl(SITE.businessChat);

  useEffect(() => {
    if (shareMode) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    // Header nav handles click scrolling. This covers browser back/forward
    // and direct hash loads without an instant jump.
    const target = hash.startsWith("#") ? hash.slice(1) : "";
    if (!target) return;
    // Old signup links land on the hero form while that page is hidden.
    const id = target === SITE.shareProblemHash ? "register" : target;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    document.getElementById(id)?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [hash, shareMode]);

  if (shareMode) {
    return (
      <div className="landing-root min-h-dvh bg-[var(--landing-bg)] text-[var(--landing-foreground)]">
        <main
          id="main"
          className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-14"
        >
          <ShareProblemForm onExit={() => exitShareProblem(setHash)} />
        </main>
      </div>
    );
  }

  return (
    <div className="landing-root min-h-dvh bg-[var(--landing-bg)] text-[var(--landing-foreground)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-[var(--landing-foreground)]"
      >
        Skip to content
      </a>

      <LandingHeader />

      <main id="main">
        <LandingHero />
        <LandingBenefits />
        <LandingBusinessHow />

        <LandingCaseStudies />
        <LandingNextStep />
        <LandingBusinessWhy />
        <LandingFaq />

        <LandingWhatsAppCta />

      </main>

      <footer className="bg-[var(--landing-foreground)] text-white">
        <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8">
          <p className="font-[family-name:var(--font-landing-display)] text-2xl font-medium">
            {SITE.name}
          </p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-white/90">
            Have a business problem worth solving? Start by sharing it with
            ImReady.
          </p>
          <ul className="mt-6 space-y-2 text-sm">
            <li>
              <a
                href={SITE.linkedIn}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                ImReady on LinkedIn
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            {whatsapp ? (
              <li>
                <a
                  href={whatsapp}
                  onClick={() => trackClick("whatsapp", "footer")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4"
                >
                  WhatsApp
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ) : null}
          </ul>
          <p className="mt-8 max-w-md text-sm leading-relaxed text-white/90">
            {SITE.privacyNote}
          </p>
          <p className="mt-6 text-sm text-white/80">
            © {year} {SITE.name}.
          </p>
        </div>
      </footer>
    </div>
  );
}
