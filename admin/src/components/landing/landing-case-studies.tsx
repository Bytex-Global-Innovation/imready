import Image from "next/image";
import { CASE_STUDIES } from "@/constants/founder-landing";

export default function LandingCaseStudies() {
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="border-t border-[var(--landing-border)] py-14 sm:py-20"
    >
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <p className="text-sm font-extrabold tracking-[0.16em] text-[var(--landing-primary)] uppercase">
          Selected work
        </p>
        <h2
          id="work-title"
          className="mt-2 max-w-3xl font-[family-name:var(--font-landing-display)] text-4xl font-bold tracking-tight sm:text-5xl"
        >
          Real problems. Technology solutions we&apos;ve built.
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--landing-muted)]">
          A glimpse of the different business challenges ImReady has helped turn
          into technology solutions.
        </p>

        <ol className="mt-10 grid gap-12">
          {CASE_STUDIES.map((study, index) => {
            const mediaFirst = index % 2 === 0;
            return (
              <li
                key={study.name}
                className="grid items-center gap-6 lg:grid-cols-2 lg:gap-10"
              >
                <div className={mediaFirst ? "" : "lg:order-2"}>
                  <CaseMedia media={study.media} />
                </div>
                <div className={mediaFirst ? "" : "lg:order-1"}>
                  <p className="font-[family-name:var(--font-landing-display)] text-2xl text-[var(--landing-primary)] lining-nums">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-2 font-[family-name:var(--font-landing-display)] text-2xl leading-snug font-medium">
                    {study.name}
                    <span className="mt-1 block text-lg font-medium text-[var(--landing-muted)]">
                      {study.title}
                    </span>
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-[var(--landing-muted)]">
                    {study.body}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed">
                    <span className="font-semibold">Solution: </span>
                    {study.solution}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function CaseMedia({
  media,
}: {
  media: (typeof CASE_STUDIES)[number]["media"];
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--landing-border)] bg-white shadow-sm">
      {media.kind === "video" ? (
        <video
          className="block h-auto w-full"
          controls
          playsInline
          preload="metadata"
          aria-label={media.alt}
        >
          <source src={media.src} type="video/mp4" />
        </video>
      ) : (
        <Image
          src={media.src}
          alt={media.alt}
          width={1024}
          height={819}
          className="block h-auto w-full"
          sizes="(min-width: 1024px) 480px, 100vw"
        />
      )}
    </div>
  );
}
