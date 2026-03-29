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
  const accentClass =
    accent === "amber"
      ? "bg-[var(--warning)]"
      : accent === "rust"
        ? "bg-[var(--alert)]"
        : "bg-[var(--accent)]";

  return (
    <div className="surface-panel rounded-[18px] p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--muted)]">
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)] md:text-[2rem]">
            {value}
          </p>
        </div>
        <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${accentClass}`} />
      </div>
      <p className="mt-2 text-xs leading-5 text-[var(--muted)] md:text-sm">{hint}</p>
    </div>
  );
}
