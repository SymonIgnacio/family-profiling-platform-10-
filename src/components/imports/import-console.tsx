"use client";

import { Download, FileSpreadsheet, UploadCloud } from "lucide-react";
import { useState, useTransition } from "react";

import {
  HOUSEHOLD_MASTER_HEADERS,
  HOUSEHOLD_MEMBERS_HEADERS,
  PROFILE_RESPONSES_HEADERS,
} from "@/lib/domain";

type ImportPreview = {
  valid: boolean;
  canCommit: boolean;
  sourceType: "csv" | "xlsx";
  summary: {
    households: number;
    members: number;
    profiles: number;
    newHouseholds: number;
    existingHouseholds: number;
  };
  errors: {
    sheet: string;
    row?: number;
    message: string;
    level?: "error" | "warning";
  }[];
  warnings: {
    sheet: string;
    row?: number;
    message: string;
    level?: "error" | "warning";
  }[];
};

export function ImportConsole({ canExport }: { canExport: boolean }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [message, setMessage] = useState("");
  const [isPreviewPending, startPreview] = useTransition();
  const [isCommitPending, startCommit] = useTransition();

  async function previewWorkbook() {
    if (!file) {
      setMessage("Choose a workbook or CSV file first.");
      return;
    }

    setMessage("");
    startPreview(async () => {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/import/preview", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as ImportPreview;
      setPreview(payload);
      setMessage(
        payload.canCommit
          ? "Preview passed. You can commit this workbook import."
          : payload.valid
            ? "The file is valid, but commit is not available for this source type."
            : "Preview found issues. Resolve them before committing.",
      );
    });
  }

  async function commitWorkbook() {
    if (!file) {
      setMessage("Choose a workbook first.");
      return;
    }

    startCommit(async () => {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/import/commit", {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json()) as {
        message?: string;
        preview?: ImportPreview;
      };

      if (!response.ok) {
        setPreview(payload.preview ?? preview);
        setMessage(payload.message ?? "Import commit failed.");
        return;
      }

      setPreview(payload.preview ?? preview);
      setMessage(payload.message ?? "Workbook import committed successfully.");
    });
  }

  const findings = [
    ...(preview?.errors ?? []),
    ...(preview?.warnings ?? []),
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="surface-panel rounded-[20px] p-5">
          <p className="font-display text-[11px] uppercase tracking-[0.22em] text-[var(--muted)]">
            Spreadsheet contract
          </p>
          <h3 className="mt-2 font-display text-[1.75rem] font-semibold">
            Preview before commit
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
            XLSX imports now run through a preview phase first. CSV remains validation-only.
          </p>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <a
              href="/api/templates/family-profiling"
              className="ink-on-dark inline-flex items-center gap-2 rounded-full bg-[var(--foreground)] px-3.5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
              style={{ color: "#fff", WebkitTextFillColor: "#fff" }}
            >
              <Download className="h-4 w-4" />
              Download template
            </a>
            <a
              href="/api/export/households?format=xlsx"
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2.5 text-sm font-medium transition ${
                canExport
                  ? "bg-white text-[var(--foreground)]"
                  : "cursor-not-allowed bg-white/50 text-[var(--muted)]"
              }`}
            >
              <FileSpreadsheet className="h-4 w-4" />
              Export workbook
            </a>
            <a
              href="/api/export/households?format=csv"
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2.5 text-sm font-medium transition ${
                canExport
                  ? "bg-white text-[var(--foreground)]"
                  : "cursor-not-allowed bg-white/50 text-[var(--muted)]"
              }`}
            >
              <Download className="h-4 w-4" />
              Export CSV
            </a>
          </div>
        </div>

        <div className="surface-panel rounded-[20px] p-5">
          <p className="font-display text-[11px] uppercase tracking-[0.22em] text-[var(--muted)]">
            Import flow
          </p>
          <h3 className="mt-2 font-display text-[1.5rem] font-semibold">
            Validate, preview, commit
          </h3>

          <label className="mt-4 flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-[18px] border border-dashed border-[rgba(31,31,29,0.15)] bg-white/65 px-5 text-center">
            <UploadCloud className="h-8 w-8 text-[var(--accent-strong)]" />
            <span className="mt-4 text-sm font-medium text-[var(--foreground)]">
              Upload an `.xlsx` workbook or `.csv` file
            </span>
            <span className="mt-2 text-sm text-[var(--muted)]">
              XLSX can be previewed and committed. CSV can only be preview-validated.
            </span>
            <input
              name="file"
              type="file"
              accept=".xlsx,.csv"
              className="mt-6 text-sm"
              onChange={(event) => {
                const nextFile = event.target.files?.[0] ?? null;
                setFile(nextFile);
                setPreview(null);
                setMessage(nextFile ? `Selected ${nextFile.name}` : "");
              }}
            />
          </label>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void previewWorkbook()}
              disabled={isPreviewPending}
              className="ink-on-dark inline-flex items-center gap-2 rounded-full bg-[var(--foreground)] px-3.5 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {isPreviewPending ? "Previewing..." : "Preview import"}
            </button>
            <button
              type="button"
              onClick={() => void commitWorkbook()}
              disabled={!preview?.canCommit || isCommitPending}
              className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2.5 text-sm font-medium text-[var(--foreground)] transition hover:bg-white/90 disabled:cursor-not-allowed disabled:bg-white/50 disabled:text-[var(--muted)]"
            >
              {isCommitPending ? "Committing..." : "Commit import"}
            </button>
          </div>

          {message ? <p className="mt-4 text-sm text-[var(--muted)]">{message}</p> : null}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <SheetSpec title="Households" headers={HOUSEHOLD_MASTER_HEADERS} />
        <SheetSpec title="Members" headers={HOUSEHOLD_MEMBERS_HEADERS} />
        <SheetSpec title="Profiles" headers={PROFILE_RESPONSES_HEADERS} />
      </div>

      {preview ? (
        <div className="surface-panel rounded-[20px] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-[11px] uppercase tracking-[0.22em] text-[var(--muted)]">
                Preview result
              </p>
              <h3 className="mt-1.5 font-display text-[1.4rem] font-semibold">
                {preview.canCommit ? "Ready to commit" : "Preview findings"}
              </h3>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--foreground)]">
              {preview.summary.households} households · {preview.summary.members} members · {preview.summary.profiles} profiles
            </span>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <StatChip label="New households" value={preview.summary.newHouseholds} />
            <StatChip label="Existing households" value={preview.summary.existingHouseholds} />
            <StatChip label="Errors" value={preview.errors.length} />
            <StatChip label="Warnings" value={preview.warnings.length} />
          </div>

          <div className="mt-4 space-y-3">
            {findings.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">
                No preview findings. The workbook matches the import contract.
              </p>
            ) : null}

            {findings.map((issue, index) => (
              <div
                key={`${issue.sheet}-${issue.row ?? 0}-${index}`}
                className={`rounded-2xl border px-4 py-3 text-sm ${
                  issue.level === "warning"
                    ? "border-[rgba(211,138,36,0.14)] bg-[rgba(211,138,36,0.08)]"
                    : "border-[rgba(180,79,37,0.14)] bg-[rgba(180,79,37,0.06)]"
                }`}
              >
                <strong>{issue.sheet}</strong>
                {issue.row ? ` · Row ${issue.row}` : ""} · {issue.message}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function SheetSpec({
  title,
  headers,
}: {
  title: string;
  headers: readonly string[];
}) {
  return (
    <div className="surface-panel rounded-[18px] p-4">
      <p className="font-display text-[11px] uppercase tracking-[0.22em] text-[var(--muted)]">
        {title}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {headers.map((header) => (
          <span
            key={header}
            className="metric-chip rounded-full px-3 py-1 text-xs text-[var(--foreground)]"
          >
            {header}
          </span>
        ))}
      </div>
    </div>
  );
}

function StatChip({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[18px] bg-white/70 p-3.5">
      <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">{label}</p>
      <p className="mt-2 font-display text-[1.65rem] font-semibold">{value}</p>
    </div>
  );
}
