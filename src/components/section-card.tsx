import type { ReactNode } from "react";

type SectionCardProps = {
  title: string;
  eyebrow?: string;
  description?: string;
  children: ReactNode;
};

export function SectionCard({
  title,
  eyebrow,
  description,
  children,
}: SectionCardProps) {
  return (
    <section className="surface-panel rounded-[26px] p-5 md:p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          {eyebrow ? (
            <p className="font-display text-xs uppercase tracking-[0.28em] text-[var(--muted)]">
              {eyebrow}
            </p>
          ) : null}
          <h3 className="mt-2 font-display text-2xl font-semibold text-[var(--foreground)]">
            {title}
          </h3>
          {description ? (
            <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--muted)]">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
