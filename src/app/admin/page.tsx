import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { SectionCard } from "@/components/section-card";
import { USER_ROLES } from "@/lib/domain";
import { getCurrentUser } from "@/lib/auth";
import { canViewAdmin } from "@/lib/permissions";
import { listAdminUsers, listAuditLogs, listImportBatches } from "@/lib/repository";

type AdminPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const user = await getCurrentUser();

  if (!canViewAdmin(user.role)) {
    redirect("/");
  }

  const { error } = await searchParams;
  const [users, importBatches, auditLogs] = await Promise.all([
    listAdminUsers(),
    listImportBatches(),
    listAuditLogs(),
  ]);

  return (
    <AppShell
      currentPath="/admin"
      eyebrow="Admin surfaces"
      title="Users, imports, and activity history."
      description="This page exposes the governance surfaces required by the alignment plan."
      user={user}
    >
      {error ? (
        <div className="mb-4 rounded-[18px] border border-[rgba(180,79,37,0.14)] bg-[rgba(180,79,37,0.06)] px-4 py-3 text-sm text-[var(--alert)]">
          {decodeURIComponent(error)}
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard title="User roles" eyebrow="Access control" description="Update which roles are attached to each user.">
          <div className="space-y-3">
            {users.map((entry) => (
              <form
                key={entry.id}
                action={`/api/admin/users/${entry.id}/roles`}
                method="post"
                className="rounded-[18px] border border-[rgba(31,31,29,0.08)] bg-white/70 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-[var(--foreground)]">{entry.name}</p>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      {entry.email} · {entry.organizationName}
                    </p>
                  </div>
                  <span className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                    {entry.roles.join(", ") || "No roles"}
                  </span>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {USER_ROLES.map((role) => (
                    <label key={role} className="flex items-center gap-2 text-sm text-[var(--foreground)]">
                      <input
                        type="checkbox"
                        name="roles"
                        value={role}
                        defaultChecked={entry.roles.includes(role)}
                      />
                      <span>{role.replaceAll("_", " ")}</span>
                    </label>
                  ))}
                </div>
                <button
                  type="submit"
                  className="mt-3 rounded-full bg-[var(--foreground)] px-3 py-2 text-sm font-medium text-white"
                  style={{ color: "#fff", WebkitTextFillColor: "#fff" }}
                >
                  Update roles
                </button>
              </form>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Import history" eyebrow="Batches" description="Recent workbook imports and their final state.">
          <div className="space-y-3">
            {importBatches.map((batch) => (
              <div
                key={batch.id}
                className="rounded-[18px] border border-[rgba(31,31,29,0.08)] bg-white/70 p-3.5"
              >
                <p className="font-medium text-[var(--foreground)]">{batch.fileName}</p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {batch.status} · {batch.rowCount} rows · {batch.createdByName} · {batch.createdAt}
                </p>
                {batch.errorSummary ? (
                  <pre className="mt-2 overflow-x-auto rounded-[14px] bg-[rgba(31,31,29,0.05)] p-3 text-xs text-[var(--muted)]">
                    {JSON.stringify(batch.errorSummary, null, 2)}
                  </pre>
                ) : null}
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Activity log"
        eyebrow="Audit"
        description="Recent actions captured for profiles, imports, exports, and role changes."
      >
        <div className="space-y-3">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="rounded-[18px] border border-[rgba(31,31,29,0.08)] bg-white/70 p-3.5"
            >
              <p className="font-medium text-[var(--foreground)]">{log.action}</p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {log.entityType} · {log.entityId} · {log.actorName} · {log.createdAt}
              </p>
            </div>
          ))}
        </div>
      </SectionCard>
    </AppShell>
  );
}
