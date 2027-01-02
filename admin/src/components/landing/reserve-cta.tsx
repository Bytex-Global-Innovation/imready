"use client";

import { REFUND_COPY, SITE } from "@/constants/founder-landing";
import { goToSection } from "@/components/landing/landing-scroll";
import TalkToUs from "@/components/landing/talk-to-us";

type Placement = "inline" | "header";

function goToShareProblem() {
  if (!SITE.shareProblemEnabled) {
    goToSection("#register");
    return;
  }
  const next = `#${SITE.shareProblemHash}`;
  if (window.location.hash !== next) {
    window.history.pushState({ imreadyShare: true }, "", next);
    window.dispatchEvent(new Event("hashchange"));
  }
}

export default function ReserveCta({
  className = "",
  showReassurance = true,
  placement = "inline",
}: {
  className?: string;
  showReassurance?: boolean;
  placement?: Placement;
}) {
  const headerBtn =
    "h-9 shrink-0 px-3 text-sm md:h-11 md:px-5 md:text-base";
  const inlineBtn = "h-11 px-5 text-base";
  const btnSize = placement === "header" ? headerBtn : inlineBtn;

  const primaryBtnClass = `inline-flex items-center justify-center rounded-lg bg-[var(--landing-primary)] font-medium text-white transition-colors hover:bg-[var(--landing-primary-hover)] ${btnSize}`;

  return (
    <div className={className}>
      <div
        className={
          placement === "header"
            ? "flex flex-row items-center gap-3"
            : "flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
        }
      >
        <a
          href={
            SITE.shareProblemEnabled ? `/#${SITE.shareProblemHash}` : "#register"
          }
          className={primaryBtnClass}
          onClick={(event) => {
            event.preventDefault();
            goToShareProblem();
          }}
        >
          <span className={placement === "header" ? "md:hidden" : "hidden"}>
            Reserve
          </span>
          <span
            className={placement === "header" ? "hidden md:inline" : "inline"}
          >
            Reserve your spot
          </span>
        </a>

        <TalkToUs
          compact={placement === "header"}
          className={placement === "header" ? "hidden lg:block" : ""}
        />
      </div>

      {showReassurance ? (
        <p className="mt-3 max-w-xl text-sm leading-relaxed">{REFUND_COPY}</p>
      ) : null}
    </div>
  );
}
