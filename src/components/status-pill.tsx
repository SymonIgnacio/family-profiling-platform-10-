import { clsx } from "clsx";

type StatusPillProps = {
  label: string;
  tone:
    | "HIGH"
    | "ELEVATED"
    | "STABLE"
    | "DRAFT"
    | "SUBMITTED"
    | "UNDER_REVIEW"
    | "PENDING"
    | "APPROVED"
    | "RETURNED"
    | "OPEN"
    | "IN_PROGRESS"
    | "CLOSED"
    | "DUE"
    | "DONE"
    | "OVERDUE";
};

const tones: Record<StatusPillProps["tone"], string> = {
  HIGH: "bg-[rgba(180,79,37,0.16)] text-[var(--alert)]",
  ELEVATED: "bg-[rgba(211,138,36,0.16)] text-[#8f5f12]",
  STABLE: "bg-[rgba(29,123,114,0.16)] text-[var(--accent-strong)]",
  DRAFT: "bg-[rgba(31,31,29,0.08)] text-[var(--foreground)]",
  SUBMITTED: "bg-[rgba(29,123,114,0.16)] text-[var(--accent-strong)]",
  UNDER_REVIEW: "bg-[rgba(211,138,36,0.16)] text-[#8f5f12]",
  PENDING: "bg-[rgba(211,138,36,0.16)] text-[#8f5f12]",
  APPROVED: "bg-[rgba(29,123,114,0.16)] text-[var(--accent-strong)]",
  RETURNED: "bg-[rgba(180,79,37,0.16)] text-[var(--alert)]",
  OPEN: "bg-[rgba(180,79,37,0.16)] text-[var(--alert)]",
  IN_PROGRESS: "bg-[rgba(211,138,36,0.16)] text-[#8f5f12]",
  CLOSED: "bg-[rgba(29,123,114,0.16)] text-[var(--accent-strong)]",
  DUE: "bg-[rgba(211,138,36,0.16)] text-[#8f5f12]",
  DONE: "bg-[rgba(29,123,114,0.16)] text-[var(--accent-strong)]",
  OVERDUE: "bg-[rgba(180,79,37,0.16)] text-[var(--alert)]",
};

export function StatusPill({ label, tone }: StatusPillProps) {
  return (
    <span
      className={clsx(
        "inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]",
        tones[tone],
      )}
    >
      {label}
    </span>
  );
}
