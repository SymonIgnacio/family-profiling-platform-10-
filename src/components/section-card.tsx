import { clsx } from "clsx";
import type { ReactNode } from "react";

type SectionCardProps = {
  title: string;
  eyebrow?: string;
  description?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
  bodyClassName?: string;
};

export function SectionCard({
  title,
  eyebrow,
  description,
  children,
  action,
  className,
  bodyClassName,
}: SectionCardProps) {
  return (
    <section className={clsx("surface-panel rounded-[20px] p-4 md:p-5", className)}>
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          {eyebrow ? (
            <p className="font-display text-[11px] uppercase tracking-[0.24em] text-[var(--muted)]">
              {eyebrow}
            </p>
          ) : null}
          <h3 className="mt-1.5 font-display text-xl font-semibold text-[var(--foreground)] md:text-[1.35rem]">
            {title}
          </h3>
          {description ? (
            <p className="mt-1.5 max-w-3xl text-sm leading-6 text-[var(--muted)]">
              {description}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className={clsx("mt-4", bodyClassName)}>{children}</div>
    </section>
  );
}
