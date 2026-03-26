import { Activity, DatabaseZap, House, LogIn, NotebookPen } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { DEMO_ROLE_COPY, type UserRole } from "@/lib/domain";

const navigation = [
  { href: "/", label: "Overview", icon: Activity },
  { href: "/households", label: "Households", icon: House },
  { href: "/intake", label: "Intake", icon: NotebookPen },
  { href: "/imports", label: "Data Exchange", icon: DatabaseZap },
];

function roleTone(role: UserRole) {
  switch (role) {
    case "ADMIN":
      return "bg-[rgba(180,79,37,0.16)] text-[var(--alert)]";
    case "PROGRAM_MANAGER":
      return "bg-[rgba(29,123,114,0.16)] text-[var(--accent-strong)]";
    case "PARTNER_ENCODER":
      return "bg-[rgba(211,138,36,0.16)] text-[#8f5f12]";
    case "ANALYST":
      return "bg-[rgba(31,31,29,0.08)] text-[var(--foreground)]";
  }
}

type AppShellProps = {
  children: ReactNode;
  currentPath: string;
  title: string;
  eyebrow: string;
  description: string;
  user: {
    name: string;
    role: UserRole;
    organizationName: string;
  };
  action?: ReactNode;
};

export function AppShell({
  children,
  currentPath,
  title,
  eyebrow,
  description,
  user,
  action,
}: AppShellProps) {
  return (
    <div className="app-grid min-h-screen">
      <div className="mx-auto flex w-full max-w-[1480px] gap-5 px-4 py-4 md:px-6">
        <aside className="surface-panel hidden w-[290px] shrink-0 rounded-[28px] p-5 lg:block">
          <div className="glow-ring rounded-[24px] bg-[rgba(255,255,255,0.72)] p-5">
            <p className="font-display text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Family Profiling
            </p>
            <h1 className="mt-4 font-display text-3xl font-semibold text-balance text-[var(--foreground)]">
              Intelligence Platform
            </h1>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              Premium operational cockpit for barangay-level social profiling and case
              follow-up.
            </p>
          </div>

          <nav className="mt-6 space-y-2">
            {navigation.map((item) => {
              const active = currentPath === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${
                    active
                      ? "bg-[var(--foreground)] text-[var(--background)]"
                      : "bg-white/50 text-[var(--foreground)] hover:bg-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 rounded-[24px] bg-[rgba(31,31,29,0.95)] p-5 text-white">
            <p className="text-xs uppercase tracking-[0.26em] text-white/50">Access mode</p>
            <div
              className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${roleTone(
                user.role,
              )}`}
            >
              {user.role.replaceAll("_", " ")}
            </div>
            <p className="mt-3 text-sm text-white/75">{DEMO_ROLE_COPY[user.role]}</p>
            <p className="mt-4 text-xs uppercase tracking-[0.24em] text-white/40">
              {user.organizationName}
            </p>
          </div>
        </aside>

        <main className="flex-1">
          <header className="surface-panel-strong fade-up rounded-[28px] px-5 py-5 md:px-7">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="font-display text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
                  {eyebrow}
                </p>
                <h2 className="mt-3 font-display text-4xl font-semibold text-balance text-[var(--foreground)]">
                  {title}
                </h2>
                <p className="mt-3 max-w-3xl text-balance text-sm leading-7 text-[var(--muted)] md:text-base">
                  {description}
                </p>
              </div>

              <div className="flex items-center gap-3">
                {action}
                <Link
                  href="/signin"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--foreground)] px-4 py-3 text-sm font-medium text-[var(--background)] transition hover:opacity-90"
                >
                  <LogIn className="h-4 w-4" />
                  Demo sign-in
                </Link>
              </div>
            </div>
          </header>

          <div className="mt-5">{children}</div>
        </main>
      </div>
    </div>
  );
}
