"use client";

import { Download, FileSpreadsheet, UploadCloud } from "lucide-react";
import { useState, useTransition } from "react";

import {
  HOUSEHOLD_MASTER_HEADERS,
  HOUSEHOLD_MEMBERS_HEADERS,
  PROFILE_RESPONSES_HEADERS,
} from "@/lib/domain";

type ValidationResponse = {
  valid: boolean;
  errors: {
    sheet: string;
    row?: number;
    message: string;
  }[];
};

export function ImportConsole({ canExport }: { canExport: boolean }) {
  const [result, setResult] = useState<ValidationResponse | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(formData: FormData) {
    setMessage("");
    startTransition(async () => {
      const response = await fetch("/api/import/validate", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as ValidationResponse & {
        message?: string;
      };
      setResult(payload);
      setMessage(
        payload.message ??
          (payload.valid
            ? "Workbook contract passed validation."
            : "Workbook failed validation. Review the row-level findings below."),
      );
    });
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="surface-panel rounded-[26px] p-6">
          <p className="font-display text-xs uppercase tracking-[0.28em] text-[var(--muted)]">
            Spreadsheet contract
          </p>
          <h3 className="mt-3 font-display text-3xl font-semibold">
            Imports that stay audit-ready
          </h3>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
            The workbook contract mirrors the form and keeps household master data,
            member rosters, and profile responses separate for clean ingestion.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="/api/templates/family-profiling"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--foreground)] px-4 py-3 text-sm font-medium text-[var(--background)] transition hover:opacity-90"
            >
              <Download className="h-4 w-4" />
              Download template
            </a>
            <a
              href="/api/export/households?format=xlsx"
              className={`inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-medium transition ${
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
              className={`inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-medium transition ${
                canExport
                  ? "bg-white text-[var(--foreground)]"
                  : "cursor-not-allowed bg-white/50 text-[var(--muted)]"
              }`}
            >
              <Download className="h-4 w-4" />
              Export CSV
            </a>
          </div>
          {!canExport ? (
            <p className="mt-3 text-sm text-[var(--alert)]">
              Demo encoder role can validate imports but cannot export household datasets.
            </p>
          ) : null}
        </div>

        <form
          action={handleSubmit}
          className="surface-panel rounded-[26px] p-6"
        >
          <p className="font-display text-xs uppercase tracking-[0.28em] text-[var(--muted)]">
            Validate upload
          </p>
          <h3 className="mt-3 font-display text-2xl font-semibold">
            Check workbook structure before ingestion
          </h3>

          <label className="mt-6 flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-[24px] border border-dashed border-[rgba(31,31,29,0.15)] bg-white/65 px-6 text-center">
            <UploadCloud className="h-8 w-8 text-[var(--accent-strong)]" />
            <span className="mt-4 text-sm font-medium text-[var(--foreground)]">
              Upload an `.xlsx` workbook or `.csv` file
            </span>
            <span className="mt-2 text-sm text-[var(--muted)]">
              Files are validated in-memory and not stored in this demo.
            </span>
            <input name="file" type="file" accept=".xlsx,.csv" className="mt-6 text-sm" />
          </label>

          <button
            type="submit"
            disabled={isPending}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--foreground)] px-4 py-3 text-sm font-medium text-[var(--background)] transition hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? "Validating..." : "Validate workbook"}
          </button>

          {message ? (
            <p className="mt-4 text-sm text-[var(--muted)]">{message}</p>
          ) : null}
        </form>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <SheetSpec title="Households" headers={HOUSEHOLD_MASTER_HEADERS} />
        <SheetSpec title="Members" headers={HOUSEHOLD_MEMBERS_HEADERS} />
        <SheetSpec title="Profiles" headers={PROFILE_RESPONSES_HEADERS} />
      </div>

      {result ? (
        <div className="surface-panel rounded-[26px] p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-xs uppercase tracking-[0.28em] text-[var(--muted)]">
                Validation output
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold">
                {result.valid ? "Ready for ingestion" : "Validation findings"}
              </h3>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                result.valid
                  ? "bg-[rgba(29,123,114,0.16)] text-[var(--accent-strong)]"
                  : "bg-[rgba(180,79,37,0.16)] text-[var(--alert)]"
              }`}
            >
              {result.errors.length} issue{result.errors.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {result.errors.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">
                Required sheets and columns are present. The workbook matches the import
                contract.
              </p>
            ) : null}

            {result.errors.map((error, index) => (
              <div
                key={`${error.sheet}-${index}`}
                className="rounded-2xl border border-[rgba(180,79,37,0.14)] bg-[rgba(180,79,37,0.06)] px-4 py-3 text-sm"
              >
                <strong>{error.sheet}</strong>
                {error.row ? ` · Row ${error.row}` : ""} · {error.message}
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
    <div className="surface-panel rounded-[24px] p-5">
      <p className="font-display text-xs uppercase tracking-[0.28em] text-[var(--muted)]">
        {title}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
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
