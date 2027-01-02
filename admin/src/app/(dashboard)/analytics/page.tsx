"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Breadcrumb from "@/components/ui/breadcrumb";
import { PanelLoader } from "@/components/ui/line-loader";
import { useDataLoader } from "@/hooks/use-data-loader";
import { analyticsApi, type AnalyticsCount, type LandingAnalytics } from "@/lib/api";

const BREADCRUMBS = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Analytics" },
];

const RANGES = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
  { days: 0, label: "All time" },
];

const PLACEMENTS: Record<string, string> = {
  header: "Header",
  "mobile-menu": "Mobile menu",
  "final-cta": "Bottom banner",
  footer: "Footer",
};

const SERIES = [
  { key: "launch", label: "Launch a Project", color: "#3b6fb0" },
  { key: "whatsapp", label: "WhatsApp", color: "#2f9e6e" },
  { key: "forms", label: "Form submissions", color: "#d98a1f" },
] as const;

const card =
  "rounded-2xl border border-[#d7e0ef] bg-white p-5 shadow-[0_10px_30px_-24px_rgba(15,35,70,0.35)]";

const plural = (n: number, word: string) =>
  `${n.toLocaleString("en-IN")} ${word}${n === 1 ? "" : "s"}`;

const shortDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });

function Stat({
  label,
  count: { users, total },
  unit,
  children,
}: {
  label: string;
  count: AnalyticsCount;
  unit: string;
  children?: React.ReactNode;
}) {
  return (
    <article className={card}>
      <h2 className="text-xs font-semibold tracking-[0.1em] text-[#7a94b3] uppercase">
        {label}
      </h2>
      <p className="mt-3 text-4xl font-bold tracking-tight text-[#0b1c30]">
        {users.toLocaleString("en-IN")}
        <span className="ml-2 text-sm font-medium text-[#64748b]">
          {users === 1 ? "user" : "users"}
        </span>
      </p>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[#475569]">
        {plural(total, unit)}
        {total > users ? (
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
            {plural(total - users, "duplicate")}
          </span>
        ) : null}
      </p>
      {children}
    </article>
  );
}

function Breakdown({
  title,
  rows,
  empty,
}: {
  title: string;
  rows: { label: string; value: number; note?: string }[];
  empty: string;
}) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <section className={card}>
      <h2 className="text-base font-semibold text-[#0b1c30]">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-[#64748b]">{empty}</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {rows.map((row) => (
            <li key={row.label} className="text-sm">
              <div className="flex justify-between gap-3 text-[#334155]">
                <span>{row.label}</span>
                <span className="font-semibold whitespace-nowrap">
                  {row.value.toLocaleString("en-IN")}
                  {row.note ? (
                    <span className="ml-2 font-normal text-[#64748b]">
                      {row.note}
                    </span>
                  ) : null}
                </span>
              </div>
              <div className="mt-1.5 h-2 rounded-full bg-[#eef2f7]">
                <div
                  className="h-2 rounded-full bg-[#3b6fb0]"
                  style={{ width: `${(row.value / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Repeats({
  title,
  users,
  groups,
  rows,
  empty,
}: {
  title: string;
  users: number;
  groups: number;
  rows: {
    key: string;
    name: string;
    detail: string;
    total: number;
    firstAtLabel: string;
    lastAtLabel: string;
  }[];
  empty: string;
}) {
  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-[#0b1c30]">{title}</h2>
        <span className="text-xs font-medium text-[#64748b]">
          {plural(users, "repeat user")}
        </span>
      </div>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-[#64748b]">{empty}</p>
      ) : (
        <ul className="mt-3 max-h-96 divide-y divide-[#eef2f7] overflow-y-auto">
          {rows.map((row) => (
            <li key={row.key} className="flex items-start justify-between gap-3 py-3 text-sm">
              <div className="min-w-0 break-words">
                <p className="font-semibold text-[#0b1c30]">{row.name}</p>
                <p className="text-[#475569]">{row.detail}</p>
                <p className="mt-1 text-xs text-[#7a94b3]">
                  First {row.firstAtLabel} · Latest {row.lastAtLabel}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                {row.total} times
              </span>
            </li>
          ))}
        </ul>
      )}
      {groups > rows.length ? (
        <p className="mt-2 text-xs text-[#64748b]">
          Showing the top {rows.length} of {groups}.
        </p>
      ) : null}
    </section>
  );
}

function Trend({ trend }: { trend: LandingAnalytics["trend"] }) {
  const max = Math.max(
    1,
    ...trend.flatMap((day) => SERIES.map(({ key }) => day[key]))
  );
  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-[#0b1c30]">
          Daily activity, last 14 days
        </h2>
        <ul className="flex flex-wrap gap-4 text-xs text-[#475569]">
          {SERIES.map((series) => (
            <li key={series.key} className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ background: series.color }}
              />
              {series.label}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-5 overflow-x-auto">
        <ol className="flex min-w-[640px] gap-2">
          {trend.map((day) => {
            const summary = `${shortDate(day.date)}: ${SERIES.map(
              ({ key, label }) => `${label} ${day[key]}`
            ).join(", ")}`;
            return (
              <li key={day.date} title={summary} className="flex-1">
                <span className="sr-only">{summary}</span>
                <div
                  aria-hidden
                  className="flex h-40 items-end justify-center gap-0.5 border-b border-[#d7e0ef]"
                >
                  {SERIES.map(({ key, color }) => (
                    <div
                      key={key}
                      className="w-2.5 rounded-t-sm"
                      style={{
                        background: color,
                        height: `${(day[key] / max) * 100}%`,
                        minHeight: day[key] ? 3 : 0,
                      }}
                    />
                  ))}
                </div>
                <p aria-hidden className="mt-2 text-center text-[11px] text-[#7a94b3]">
                  {shortDate(day.date)}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export default function AnalyticsPage() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<LandingAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { begin, end } = useDataLoader();

  useEffect(() => {
    let stale = false;
    async function load() {
      begin();
      setIsLoading(true);
      setError(null);
      try {
        const result = await analyticsApi.get(days);
        if (!stale) setData(result);
      } catch (err) {
        if (stale) return;
        setData(null);
        setError(
          err instanceof Error ? err.message : "Failed to load analytics."
        );
      } finally {
        if (!stale) setIsLoading(false);
        end();
      }
    }
    void load();
    return () => {
      stale = true;
    };
  }, [begin, end, days]);

  return (
    <div className="space-y-5">
      <Breadcrumb items={BREADCRUMBS} />

      <header className="relative overflow-hidden rounded-2xl border border-[#cfe0f5] bg-[linear-gradient(160deg,#f5f9ff_0%,#eaf3ff_50%,#dcecff_100%)] px-5 py-6 sm:px-6">
        <div className="pointer-events-none absolute -top-10 -right-12 h-40 w-40 rounded-full bg-[#9ec5f0]/25" />
        <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#5a7aa0] uppercase">
              Overview
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#1e4f8c] sm:text-[28px]">
              Analytics
            </h1>
            <p className="mt-1 max-w-xl text-sm leading-6 text-[#5a7aa0]">
              How visitors use the homepage form and buttons.
            </p>
          </div>
          <div
            role="group"
            aria-label="Date range"
            className="flex flex-wrap gap-1 self-start rounded-xl border border-[#cfe0f5] bg-white/80 p-1 lg:self-auto"
          >
            {RANGES.map((range) => (
              <button
                key={range.days}
                type="button"
                aria-pressed={days === range.days}
                onClick={() => setDays(range.days)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  days === range.days
                    ? "bg-[#3b6fb0] text-white"
                    : "text-[#3b6fb0] hover:bg-[#eaf3ff]"
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {isLoading ? (
        <div className={card}>
          <PanelLoader label="Loading analytics…" />
        </div>
      ) : error ? (
        <div role="alert" className="rounded-2xl bg-red-50 px-5 py-3 text-sm text-red-600">
          {error}
        </div>
      ) : data ? (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Stat
              label="Filled the form"
              count={data.forms}
              unit="submission"
            >
              <Link
                href="/new-clients"
                className="mt-2 inline-block text-xs font-semibold text-[#3b6fb0] hover:underline"
              >
                View new clients
              </Link>
            </Stat>
            <Stat
              label="Clicked Launch a Project"
              count={data.clicks.launch}
              unit="click"
            />
            <Stat
              label="Clicked WhatsApp"
              count={data.clicks.whatsapp}
              unit="click"
            />
          </div>
          <p className="text-xs text-[#64748b]">
            Form users are counted by mobile number. Click users are counted by
            browser. Each submission or click after the first counts as a duplicate.
          </p>

          <div className="grid gap-4 lg:grid-cols-2">
            <Repeats
              title="Duplicate form submissions"
              users={data.repeats.forms.users}
              groups={data.repeats.forms.users}
              empty="No one filled the form more than once in this period."
              rows={data.repeats.forms.items.map((row) => ({
                ...row,
                key: row.phone,
                detail: `${row.company} · ${row.phone}`,
              }))}
            />
            <Repeats
              title="Duplicate clicks"
              users={data.repeats.clicks.users}
              groups={data.repeats.clicks.groups}
              empty="No one clicked the same button more than once in this period."
              rows={data.repeats.clicks.items.map((row) => ({
                ...row,
                key: `${row.event}-${row.visitor}`,
                name: `Visitor ${row.visitor}`,
                detail: row.event === "launch" ? "Launch a Project" : "WhatsApp",
              }))}
            />
          </div>

          {data.trend.length ? <Trend trend={data.trend} /> : null}

          <div className="grid gap-4 lg:grid-cols-2">
            <Breakdown
              title="WhatsApp clicks by location"
              empty="No WhatsApp clicks yet."
              rows={data.clicks.whatsapp.placements.map((row) => ({
                label: PLACEMENTS[row.placement] ?? row.placement,
                value: row.total,
                note: `(${plural(row.users, "user")})`,
              }))}
            />
            <Breakdown
              title="Form submissions by solution type"
              empty="No form submissions in this period."
              rows={data.solutionTypes.map((row) => ({
                label: row.solutionType,
                value: row.total,
              }))}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
