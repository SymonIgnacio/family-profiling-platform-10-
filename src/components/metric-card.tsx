import { ArrowUpRight } from "lucide-react";

type MetricCardProps = {
  label: string;
  value: string;
  hint: string;
  accent?: "teal" | "amber" | "rust";
};

export function MetricCard({
  label,
  value,
  hint,
  accent = "teal",
}: MetricCardProps) {
  const orbClass =
    accent === "amber"
      ? "from-[rgba(211,138,36,0.22)] to-[rgba(255,255,255,0.82)]"
      : accent === "rust"
        ? "from-[rgba(180,79,37,0.18)] to-[rgba(255,255,255,0.82)]"
        : "from-[rgba(29,123,114,0.2)] to-[rgba(255,255,255,0.82)]";

  return (
    <div className="surface-panel fade-up rounded-[24px] p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[var(--muted)]">{label}</p>
          <p className="mt-3 font-display text-4xl font-semibold text-[var(--foreground)]">
            {value}
          </p>
        </div>
        <div
          className={`orb flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${orbClass}`}
        >
          <ArrowUpRight className="h-5 w-5 text-[var(--foreground)]" />
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{hint}</p>
    </div>
  );
}
