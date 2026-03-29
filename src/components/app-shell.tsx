import { Activity, DatabaseZap, House, LayoutDashboard, LogIn, NotebookPen, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { DEMO_ROLE_COPY, type UserRole } from "@/lib/domain";
import { canReviewProfiles, canViewAdmin } from "@/lib/permissions";

const baseNavigation = [
  { href: "/", label: "Overview", icon: Activity },
  { href: "/households", label: "Households", icon: House },
  { href: "/intake", label: "Intake", icon: NotebookPen },
  { href: "/imports", label: "Data Exchange", icon: DatabaseZap },
  { href: "/analytics", label: "Analytics", icon: LayoutDashboard },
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
      return "bg-white/12 text-white";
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
  const navigation = [
    ...baseNavigation,
    ...(canReviewProfiles(user.role)
      ? [{ href: "/reviews", label: "Reviews", icon: ShieldCheck }]
      : []),
    ...(canViewAdmin(user.role)
      ? [{ href: "/admin", label: "Admin", icon: ShieldCheck }]
      : []),
  ];

  return (
    <div className="app-grid min-h-screen">
      <div className="mx-auto flex w-full max-w-[1520px] gap-4 px-3 py-3 md:px-4">
        <aside className="surface-panel hidden w-[248px] shrink-0 rounded-[22px] p-4 lg:flex lg:flex-col">
          <div className="rounded-[18px] border border-[var(--line)] bg-white/78 p-4">
            <p className="font-display text-[11px] uppercase tracking-[0.24em] text-[var(--muted)]">
              Family Profiling
            </p>
            <h1 className="mt-2 font-display text-[1.9rem] font-semibold leading-tight text-[var(--foreground)]">
              Intelligence Platform
            </h1>
            <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
              Compact admin cockpit for profiling, review queues, and follow-through.
            </p>
          </div>

          <nav className="mt-4 space-y-1.5">
            {navigation.map((item) => {
              const active = currentPath === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm transition ${
                    active
                      ? "ink-on-dark bg-[var(--foreground)] text-white"
                      : "bg-white/58 text-[var(--foreground)] hover:bg-white"
                  }`}
                  style={active ? { color: "#fff", WebkitTextFillColor: "#fff" } : undefined}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto rounded-[20px] bg-[rgba(31,31,29,0.96)] p-4 text-white">
            <p className="text-[11px] uppercase tracking-[0.22em] text-white/55">Access mode</p>
            <div
              className={`mt-2 inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] ${roleTone(
                user.role,
              )}`}
            >
              {user.role.replaceAll("_", " ")}
            </div>
            <p className="mt-2 text-sm leading-6 text-white/76">{DEMO_ROLE_COPY[user.role]}</p>
            <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-white/42">
              {user.organizationName}
            </p>
          </div>
        </aside>

        <main className="flex-1">
          <nav className="mb-3 flex gap-2 overflow-x-auto lg:hidden">
            {navigation.map((item) => {
              const active = currentPath === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm whitespace-nowrap ${
                    active
                      ? "ink-on-dark bg-[var(--foreground)] text-white"
                      : "surface-panel text-[var(--foreground)]"
                  }`}
                  style={active ? { color: "#fff", WebkitTextFillColor: "#fff" } : undefined}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <header className="surface-panel-strong rounded-[22px] px-4 py-4 md:px-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div>
                <p className="font-display text-[11px] uppercase tracking-[0.24em] text-[var(--muted)]">
                  {eyebrow}
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-balance text-[var(--foreground)] md:text-[2.35rem]">
                  {title}
                </h2>
                <p className="mt-2 max-w-3xl text-balance text-sm leading-6 text-[var(--muted)]">
                  {description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {action}
                <Link
                  href="/signin"
                  className="ink-on-dark inline-flex items-center gap-2 rounded-full bg-[var(--foreground)] px-3.5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
                  style={{ color: "#fff", WebkitTextFillColor: "#fff" }}
                >
                  <LogIn className="h-4 w-4" />
                  Demo sign-in
                </Link>
              </div>
            </div>
          </header>

          <div className="mt-4">{children}</div>
        </main>
      </div>
    </div>
  );
}
