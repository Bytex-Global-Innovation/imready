"use client";

import { useEffect, useState } from "react";
import { Search, Trash2 } from "@/components/icons";
import Breadcrumb from "@/components/ui/breadcrumb";
import ConfirmModal from "@/components/ui/confirm-modal";
import { PanelLoader } from "@/components/ui/line-loader";
import Pagination from "@/components/ui/pagination";
import { useDataLoader } from "@/hooks/use-data-loader";
import {
  launchRequestsApi,
  type LaunchRequestSubmission,
  type LaunchRequestsResponse,
} from "@/lib/api";

const BREADCRUMBS = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "New Clients" },
];

const PAGE_SIZE = 10;
const PREVIEW_LENGTH = 120;

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "C";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function Requirement({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > PREVIEW_LENGTH;
  return (
    <div className="break-words whitespace-pre-line text-[#475569]">
      {long && !open ? `${text.slice(0, PREVIEW_LENGTH).trimEnd()}…` : text}
      {long ? (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="ml-2 cursor-pointer text-xs font-semibold whitespace-nowrap text-[#3b6fb0] hover:underline"
        >
          {open ? "Show less" : "Show more"}
        </button>
      ) : null}
    </div>
  );
}

function PhoneLink({ phone }: { phone: string }) {
  return (
    <a
      href={`https://wa.me/${phone.replace(/\D/g, "")}`}
      target="_blank"
      rel="noopener noreferrer"
      title="Open in WhatsApp"
      className="whitespace-nowrap text-[#3b6fb0] hover:underline"
    >
      {phone}
    </a>
  );
}

function SolutionType({ value }: { value: string }) {
  return (
    <span className="inline-flex rounded-full bg-[#eaf3ff] px-2.5 py-1 text-xs font-medium text-[#1e4f8c]">
      {value}
    </span>
  );
}

function DeleteButton({
  client,
  onClick,
  compact = false,
}: {
  client: LaunchRequestSubmission;
  onClick: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={`Delete ${client.name}`}
      title="Delete"
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-red-200 bg-white text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 ${compact ? "p-2" : "px-3 py-1.5"}`}
    >
      <Trash2 className="h-3.5 w-3.5" aria-hidden />
      {compact ? null : "Delete"}
    </button>
  );
}

export default function NewClientsPage() {
  const [target, setTarget] = useState<LaunchRequestSubmission | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [reloads, setReloads] = useState(0);
  const [data, setData] = useState<LaunchRequestsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const { begin, end } = useDataLoader();

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setCurrentPage(1);
    }, 300);
    return () => window.clearTimeout(timeoutId);
  }, [searchInput]);

  useEffect(() => {
    let stale = false;
    async function load() {
      begin();
      setIsLoading(true);
      setError(null);
      try {
        const result = await launchRequestsApi.list(currentPage, {
          search,
          pageSize: PAGE_SIZE,
        });
        if (!stale) setData(result);
      } catch (err) {
        if (stale) return;
        setData(null);
        setError(
          err instanceof Error ? err.message : "Failed to load new clients."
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
  }, [begin, end, currentPage, search, reloads]);

  function askDelete(client: LaunchRequestSubmission) {
    setDeleteError(null);
    setTarget(client);
  }

  async function confirmDelete() {
    if (!target || deleting) return;
    setDeleting(true);
    try {
      await launchRequestsApi.remove(target.id);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Failed to delete this client."
      );
    }
    setDeleting(false);
    setTarget(null);
    // Step back when the only row on a later page is gone.
    if (data?.clients.length === 1 && currentPage > 1) {
      setCurrentPage(currentPage - 1);
    } else {
      setReloads((n) => n + 1);
    }
  }

  const clients = data?.clients ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-5">
      <Breadcrumb items={BREADCRUMBS} />

      <header className="relative overflow-hidden rounded-2xl border border-[#cfe0f5] bg-[linear-gradient(160deg,#f5f9ff_0%,#eaf3ff_50%,#dcecff_100%)] px-5 py-6 sm:px-6">
        <div className="pointer-events-none absolute -top-10 -right-12 h-40 w-40 rounded-full bg-[#9ec5f0]/25" />
        <div className="pointer-events-none absolute -bottom-14 left-16 h-32 w-32 rounded-full bg-[#b7d4f5]/35" />
        <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#5a7aa0] uppercase">
              People & work
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#1e4f8c] sm:text-[28px]">
              New Clients
            </h1>
            <p className="mt-1 max-w-xl text-sm leading-6 text-[#5a7aa0]">
              Businesses who submitted the “Launch your industry project” form
              on the homepage.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#cfe0f5] bg-white/80 px-3 py-1.5 text-xs font-medium text-[#3b6fb0]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3b6fb0]" />
            {total} submission{total === 1 ? "" : "s"}
          </div>
        </div>
      </header>

      <section className="overflow-hidden rounded-2xl border border-[#d7e0ef] bg-white shadow-[0_10px_30px_-24px_rgba(15,35,70,0.35)]">
        <div className="flex flex-col gap-3 border-b border-[#e8eef6] bg-[#f7faff] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-xs font-semibold tracking-[0.1em] text-[#7a94b3] uppercase">
            Search new clients
          </p>
          <div className="relative w-full max-w-md min-w-0">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7a94b3]" />
            <input
              type="search"
              aria-label="Search new clients"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Name, organisation, mobile, type, or requirement"
              className="admin-input w-full pl-9!"
            />
          </div>
        </div>

        {deleteError ? (
          <div role="alert" className="border-b border-red-100 bg-red-50 px-5 py-3 text-sm text-red-600">
            {deleteError}
          </div>
        ) : null}

        {isLoading ? (
          <PanelLoader label="Loading new clients…" />
        ) : error ? (
          <div role="alert" className="bg-red-50 px-5 py-3 text-sm text-red-600">
            {error}
          </div>
        ) : clients.length === 0 ? (
          <div className="flex min-h-[280px] items-center justify-center px-6 py-12 text-center">
            <div>
              <p className="text-sm font-medium text-[#0b1c30]">
                {search ? "No matching clients" : "No new clients yet"}
              </p>
              <p className="mt-1 text-xs text-[#6b7280]">
                {search
                  ? "Try a different search."
                  : "Submissions from the homepage form will show up here."}
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[1040px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e8eef6] bg-[#f7faff] text-[11px] font-semibold tracking-[0.12em] text-[#7a94b3] uppercase">
                    <th className="px-5 py-3.5">Name</th>
                    <th className="px-3 py-3.5">Organisation</th>
                    <th className="px-3 py-3.5">Mobile</th>
                    <th className="px-3 py-3.5">Type of solution</th>
                    <th className="px-3 py-3.5">Project requirement</th>
                    <th className="px-3 py-3.5">Submitted</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((client) => (
                    <tr
                      key={client.id}
                      className="border-b border-[#eef2f7] align-top transition-colors last:border-b-0 hover:bg-[#f7faff]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3b6fb0] text-[11px] font-semibold text-white">
                            {initials(client.name)}
                          </span>
                          <p className="font-semibold text-[#0b1c30]">
                            {client.name}
                          </p>
                        </div>
                      </td>
                      <td className="px-3 py-4 text-[#334155]">{client.company}</td>
                      <td className="px-3 py-4">
                        <PhoneLink phone={client.phone} />
                      </td>
                      <td className="px-3 py-4">
                        <SolutionType value={client.solutionType} />
                      </td>
                      <td className="max-w-[340px] min-w-[200px] px-3 py-4">
                        <Requirement text={client.problem} />
                      </td>
                      <td className="px-3 py-4 text-[#64748b]">
                        {client.submittedAtLabel}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <DeleteButton compact client={client} onClick={() => askDelete(client)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-[#eef2f7] sm:hidden">
              {clients.map((client) => (
                <li key={client.id} className="space-y-2 px-4 py-4 text-sm">
                  <p className="font-semibold text-[#0b1c30]">{client.name}</p>
                  <p className="text-[#475569]">{client.company}</p>
                  <p>
                    <PhoneLink phone={client.phone} />
                  </p>
                  <SolutionType value={client.solutionType} />
                  <Requirement text={client.problem} />
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs text-[#7a94b3]">
                      {client.submittedAtLabel}
                    </p>
                    <DeleteButton client={client} onClick={() => askDelete(client)} />
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-[#e8eef6] px-4 py-3 sm:px-5">
              <Pagination
                currentPage={data?.page ?? 1}
                totalPages={data?.totalPages ?? 1}
                totalEntries={total}
                pageSize={PAGE_SIZE}
                onPageChange={setCurrentPage}
                entryLabel="clients"
              />
            </div>
          </>
        )}
      </section>

      <ConfirmModal
        open={Boolean(target)}
        title="Delete client?"
        message={`This permanently deletes the submission from ${target?.name ?? ""} (${target?.company ?? ""}). It will also be removed from Analytics.`}
        isLoading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setTarget(null)}
      />
    </div>
  );
}
