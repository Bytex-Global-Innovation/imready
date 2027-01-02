"use client";

import { useEffect, useId, useState } from "react";
import Image from "next/image";
import { ChevronDown, Menu, X } from "lucide-react";
import WhatsAppIcon from "@/components/landing/whatsapp-icon";
import { BUSINESS_NAV, SITE, whatsappUrl } from "@/constants/founder-landing";
import { trackClick } from "@/components/landing/landing-analytics";
import { goToSection } from "@/components/landing/landing-scroll";

function onSectionClick(
  event: React.MouseEvent<HTMLAnchorElement>,
  href: string
) {
  if (!href.startsWith("#")) return;
  event.preventDefault();
  goToSection(href);
}

function NavDropdown({
  label,
  links,
}: {
  label: string;
  links: readonly { href: string; label: string }[];
}) {
  return (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-1 text-sm font-medium text-[var(--landing-foreground)]/80 marker:content-none [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown className="size-4" aria-hidden />
      </summary>
      <div className="absolute top-[calc(100%+12px)] left-0 z-50 min-w-52 rounded-xl border border-[var(--landing-border)] bg-white py-2 shadow-lg">
        {links.map((link) => (
          <a
            key={`${label}-${link.href}-${link.label}`}
            href={link.href}
            className="block px-4 py-2 text-sm text-[var(--landing-foreground)] hover:bg-[var(--landing-bg)]"
            onClick={(event) => {
              onSectionClick(event, link.href);
              event.currentTarget.closest("details")?.removeAttribute("open");
            }}
          >
            {link.label}
          </a>
        ))}
      </div>
    </details>
  );
}

export default function LandingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const titleId = useId();
  const whatsapp = whatsappUrl(SITE.businessChat);

  useEffect(() => {
    if (!menuOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  function closeAndGo(
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) {
    onSectionClick(event, href);
    setMenuOpen(false);
  }

  const mobileLinks = [
    { href: "#benefits", label: "For Business" },
    { href: BUSINESS_NAV.studentsHref, label: "For Students" },
    { href: BUSINESS_NAV.collegesHref, label: "For Colleges" },
    { href: BUSINESS_NAV.resources[0].href, label: "Resources" },
  ];

  return (
    <header
      id="top"
      className="sticky top-0 z-40 bg-[var(--landing-bg)] px-3 pt-3 sm:px-6"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-nowrap items-center justify-between gap-3 rounded-full border border-[var(--landing-border)] bg-white/95 px-4 py-2 shadow-sm sm:gap-4 sm:px-6">
          <a
            href="#top"
            className="shrink-0"
            onClick={(event) => onSectionClick(event, "#top")}
          >
            <Image
              src="/imready_logo.jpeg"
              alt={`${SITE.name} logo`}
              width={120}
              height={40}
              className="block h-8 w-auto object-contain sm:h-9"
              priority
            />
          </a>

          <nav
            aria-label="Main navigation"
            className="hidden min-w-0 flex-1 items-center justify-center gap-5 xl:flex"
          >
            <NavDropdown label="For Business" links={BUSINESS_NAV.forBusiness} />
            <a
              href={BUSINESS_NAV.studentsHref}
              className="whitespace-nowrap text-sm font-medium text-[var(--landing-foreground)]/70 underline-offset-4 transition-colors hover:text-[var(--landing-foreground)] hover:underline"
            >
              For Students
            </a>
            <a
              href={BUSINESS_NAV.collegesHref}
              className="whitespace-nowrap text-sm font-medium text-[var(--landing-foreground)]/70 underline-offset-4 transition-colors hover:text-[var(--landing-foreground)] hover:underline"
            >
              For Colleges
            </a>
            <NavDropdown label="Resources" links={BUSINESS_NAV.resources} />
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {whatsapp ? (
              <a
                href={whatsapp}
                onClick={() => trackClick("whatsapp", "header")}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden h-9 items-center gap-1.5 rounded-lg border border-[var(--landing-border)] bg-white px-3 text-sm font-medium text-[var(--landing-foreground)] sm:inline-flex md:h-11 md:px-4"
              >
                <WhatsAppIcon className="size-5" />
                WhatsApp
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}
            <a
              href="#register"
              className="inline-flex h-9 items-center justify-center rounded-lg bg-[var(--landing-primary)] px-3 text-sm font-medium text-white transition-colors hover:bg-[var(--landing-primary-hover)] md:h-11 md:px-5 md:text-base"
              onClick={(event) => {
                trackClick("launch", "header");
                onSectionClick(event, "#register");
              }}
            >
              <span className="md:hidden">Launch</span>
              <span className="hidden md:inline">Launch a Project</span>
            </a>
            <button
              type="button"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-[var(--landing-foreground)]/15 bg-white text-[var(--landing-foreground)] transition-colors hover:bg-[var(--landing-bg)] md:size-11 xl:hidden"
              aria-expanded={menuOpen}
              aria-controls="landing-mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? (
                <X className="size-5" aria-hidden />
              ) : (
                <Menu className="size-5" aria-hidden />
              )}
            </button>
          </div>
        </div>
      </div>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 xl:hidden" id="landing-mobile-menu">
          <button
            type="button"
            className="absolute inset-0 cursor-pointer bg-black/20 supports-backdrop-filter:backdrop-blur-xs"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="absolute top-0 right-0 flex h-full w-[min(20rem,88vw)] flex-col bg-white shadow-xl ring-1 ring-[var(--landing-foreground)]/10"
          >
            <div className="flex items-center justify-between border-b border-[var(--landing-border)] px-5 py-4">
              <p
                id={titleId}
                className="font-[family-name:var(--font-landing-display)] text-lg font-semibold tracking-tight text-[var(--landing-foreground)]"
              >
                Menu
              </p>
              <button
                type="button"
                className="inline-flex size-10 items-center justify-center rounded-lg text-[var(--landing-muted)] transition-colors hover:bg-[var(--landing-bg)] hover:text-[var(--landing-foreground)]"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="flex flex-1 flex-col overflow-y-auto p-3">
              {mobileLinks.map((link) => (
                <a
                  key={`${link.href}-${link.label}`}
                  href={link.href}
                  className="rounded-lg px-3 py-3 text-base font-medium text-[var(--landing-foreground)] transition-colors hover:bg-[var(--landing-bg)]"
                  {...(link.href.startsWith("#")
                    ? { onClick: (event: React.MouseEvent<HTMLAnchorElement>) => closeAndGo(event, link.href) }
                    : { onClick: () => setMenuOpen(false) })}
                >
                  {link.label}
                </a>
              ))}
              {whatsapp ? (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg px-3 py-3 text-base font-medium text-[var(--landing-foreground)] transition-colors hover:bg-[var(--landing-bg)]"
                  onClick={() => {
                    trackClick("whatsapp", "mobile-menu");
                    setMenuOpen(false);
                  }}
                >
                  WhatsApp
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : null}
            </nav>
          </div>
        </div>
      ) : null}
    </header>
  );
}
