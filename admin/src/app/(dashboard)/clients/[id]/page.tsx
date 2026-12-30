"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Breadcrumb from "@/components/ui/breadcrumb";
import ClientStatus from "@/components/ui/client-status";
import {
  BLOCKER_OPTIONS,
  GOAL_OPTIONS,
  HEARD_FROM_OPTIONS,
  HELP_NEEDED_OPTIONS,
  LEGACY_BLOCKERS,
  LEGACY_EFFORT,
  LEGACY_IDEA_STAGES,
  LEGACY_INVOLVEMENT,
  LEGACY_PHASES,
  LEGACY_PROJECT_TYPES,
  PERSONA_OPTIONS,
  RUNNING_FOR_OPTIONS,
  TEAM_SIZE_OPTIONS,
  TIMELINE_OPTIONS,
  buildReservationMessage,
  normalizePhone,
  optionLabel,
  type Option,
} from "@/constants/share-problem";
import { clientsApi, type ClientSubmission } from "@/lib/api";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "C";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

/** Option label, with the typed text added when "Other" was chosen. */
function labelWithOther(options: readonly Option[], id: string, other: string) {
  const label = optionLabel(options, id);
  return id === "other" && other.trim() ? `${label} — ${other.trim()}` : label;
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="h-full rounded-xl border border-[#e8eef6] bg-white px-4 py-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7a94b3]">
        {label}
      </p>
      <div className="mt-1.5 text-sm font-medium break-words whitespace-pre-wrap text-[#0b1c30]">
        {value || "—"}
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#7a94b3]">
        {title}
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function BulletList({ items }: { items: string[] }) {
  if (items.length === 0) return "—";
  return (
    <ul className="list-disc space-y-1 pl-4">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default function ClientDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const clientId = params.id;

  const [detail, setDetail] = useState<ClientSubmission | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await clientsApi.getClient(clientId);
      setDetail(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load client.");
    } finally {
      setIsLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const breadcrumbs = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Clients", href: "/clients" },
    { label: detail?.name || "Client" },
  ];

  if (isLoading) {
    return (
      <div className="space-y-5">
        <Breadcrumb items={breadcrumbs} />
        <div className="admin-skeleton h-36 rounded-2xl" />
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="admin-skeleton h-24 rounded-2xl" />
          ))}
        </div>
        <div className="admin-skeleton h-48 rounded-2xl" />
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="space-y-5">
        <Breadcrumb items={breadcrumbs} />
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">
          {error || "Client submission not found."}
        </div>
        <button
          type="button"
          className="inline-flex cursor-pointer items-center rounded-full border border-[#d7e0ef] bg-white px-4 py-2 text-sm font-semibold text-[#3b6fb0] transition-colors hover:border-[#3b6fb0] hover:bg-[#eaf3ff]"
          onClick={() => router.push("/clients")}
        >
          ← Back to clients
        </button>
      </div>
    );
  }

  // The earlier pay-first form always stored a UTR; the current one never does.
  const isLegacy = Boolean(detail.paymentReference);
  const phone = normalizePhone(detail.phone);
  const reservationHref =
    phone && detail.status === "submitted" && !isLegacy
      ? `https://wa.me/${phone.slice(1)}?text=${encodeURIComponent(
          buildReservationMessage(detail.name),
        )}`
      : null;

  return (
    <div className="space-y-5">
      <Breadcrumb items={breadcrumbs} />

      <header className="relative overflow-hidden rounded-2xl border border-[#cfe0f5] bg-[linear-gradient(160deg,#f5f9ff_0%,#eaf3ff_50%,#dcecff_100%)] px-5 py-6 sm:px-6">
        <div className="pointer-events-none absolute -right-12 -top-10 h-40 w-40 rounded-full bg-[#9ec5f0]/25" />
        <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#3b6fb0] text-sm font-semibold text-white">
              {initials(detail.name)}
            </span>
            <div>
              <ClientStatus status={detail.status} />
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#1e4f8c]">
                {detail.name}
              </h1>
              <p className="mt-1 text-sm text-[#5a7aa0]">
                Submitted {detail.submittedAtLabel}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {reservationHref ? (
              <a
                href={reservationHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full bg-[#3b6fb0] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1e4f8c]"
              >
                It&apos;s a fit: send ₹449 message
                <span className="sr-only"> on WhatsApp (opens in a new tab)</span>
              </a>
            ) : null}
            <button
              type="button"
              className="inline-flex cursor-pointer items-center rounded-full border border-[#d7e0ef] bg-white px-4 py-2 text-sm font-semibold text-[#3b6fb0] transition-colors hover:border-[#3b6fb0] hover:bg-[#eaf3ff]"
              onClick={() => router.push("/clients")}
            >
              ← Back to clients
            </button>
          </div>
        </div>
      </header>

      <Section title="Contact details">
        <Field label="Name" value={detail.name} />
        <Field label="Business name" value={detail.company} />
        {isLegacy ? (
          <Field label="Email" value={detail.email} />
        ) : (
          <Field label="Role" value={detail.role} />
        )}
        <Field label="WhatsApp number" value={detail.phone} />
        {isLegacy ? null : (
          <>
            <Field
              label="I'm a..."
              value={optionLabel(PERSONA_OPTIONS, detail.persona)}
            />
            <Field
              label="I want to..."
              value={optionLabel(GOAL_OPTIONS, detail.goal)}
            />
            <Field
              label="How did they hear about us?"
              value={labelWithOther(
                HEARD_FROM_OPTIONS,
                detail.heardFrom,
                detail.heardFromOther,
              )}
            />
          </>
        )}
      </Section>

      {isLegacy ? (
        <LegacyDetails detail={detail} />
      ) : detail.status === "interested" ? (
        <p className="rounded-xl border border-[#e8eef6] bg-white px-4 py-3 text-sm text-[#475569]">
          Step 2 is not filled in yet, so there are no problem details. You can
          still reach them on WhatsApp.
        </p>
      ) : (
        <Section title="Business & problem">
          <Field label="Kind of business" value={detail.businessType} />
          <Field
            label="Running for"
            value={optionLabel(RUNNING_FOR_OPTIONS, detail.runningFor)}
          />
          <Field
            label="People"
            value={optionLabel(TEAM_SIZE_OPTIONS, detail.teamSize)}
          />
          <Field
            label="Wants it solved"
            value={optionLabel(TIMELINE_OPTIONS, detail.timeline)}
          />
          <div className="sm:col-span-2">
            <Field label="Problem" value={detail.problem} />
          </div>
          <Field
            label="What's stopping them"
            value={optionLabel(BLOCKER_OPTIONS, detail.blocker)}
          />
          <Field
            label="What would help most"
            value={
              <BulletList
                items={detail.helpNeeded.map((id) =>
                  labelWithOther(
                    HELP_NEEDED_OPTIONS,
                    id,
                    detail.helpNeededOther,
                  ),
                )}
              />
            }
          />
        </Section>
      )}
    </div>
  );
}

/** Answers that only the earlier pay-first form asked for. */
function LegacyDetails({ detail }: { detail: ClientSubmission }) {
  const plan = detail.readyPlan.map((item) => {
    const phase = optionLabel(LEGACY_PHASES, item.phase);
    const involvement = optionLabel(LEGACY_INVOLVEMENT, item.involvement);
    const effort =
      item.involvement !== "skip" && item.effort
        ? ` · Effort: ${optionLabel(LEGACY_EFFORT, item.effort)}`
        : "";
    return `${phase}: ${involvement}${effort}`;
  });

  return (
    <Section title="Payment & problem">
      <Field
        label="UPI transaction ID (UTR)"
        value={<span className="font-mono">{detail.paymentReference}</span>}
      />
      <Field
        label="Idea stage"
        value={optionLabel(LEGACY_IDEA_STAGES, detail.ideaStage)}
      />
      <div className="sm:col-span-2">
        <Field label="Problem" value={detail.problem} />
      </div>
      <Field
        label="Project type"
        value={
          <BulletList
            items={detail.projectTypes.map((id) =>
              labelWithOther(LEGACY_PROJECT_TYPES, id, detail.projectTypeOther),
            )}
          />
        }
      />
      <Field
        label="Biggest blocker"
        value={labelWithOther(
          [...LEGACY_BLOCKERS, ...BLOCKER_OPTIONS],
          detail.blocker,
          detail.blockerOther,
        )}
      />
      <div className="sm:col-span-2">
        <Field label="How the teams should work" value={<BulletList items={plan} />} />
      </div>
    </Section>
  );
}
