import Link from "next/link";
import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { SectionCard } from "@/components/section-card";
import { StatusPill } from "@/components/status-pill";
import { getCurrentUser } from "@/lib/auth";
import { canReviewProfiles } from "@/lib/permissions";
import { listPendingReviews } from "@/lib/repository";

type ReviewsPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function ReviewsPage({ searchParams }: ReviewsPageProps) {
  const user = await getCurrentUser();

  if (!canReviewProfiles(user.role)) {
    redirect("/");
  }

  const { error } = await searchParams;
  const queue = await listPendingReviews();

  return (
    <AppShell
      currentPath="/reviews"
      eyebrow="Reviewer queue"
      title="Approve or return submitted profiles."
      description="Each row shows the latest submitted profile version waiting for reviewer action."
      user={user}
    >
      {error ? (
        <div className="mb-4 rounded-[18px] border border-[rgba(180,79,37,0.14)] bg-[rgba(180,79,37,0.06)] px-4 py-3 text-sm text-[var(--alert)]">
          {decodeURIComponent(error)}
        </div>
      ) : null}

      <SectionCard
        title="Pending reviews"
        eyebrow="Current queue"
        description="Approve records that are ready, or return them with a concrete correction note."
      >
        <div className="space-y-4">
          {queue.map((item) => (
            <div
              key={item.profileId}
              className="grid gap-4 rounded-[20px] border border-[rgba(31,31,29,0.08)] bg-white/70 p-4 xl:grid-cols-[1.1fr_0.9fr]"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill label={item.status.replaceAll("_", " ")} tone={item.status} />
                  <StatusPill label={item.reviewState} tone={item.reviewState} />
                  <StatusPill label={item.band} tone={item.band} />
                </div>

                <p className="mt-3 font-display text-2xl font-semibold text-[var(--foreground)]">
                  {item.headOfHousehold}
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {item.householdId} · Version {item.version} · {item.barangay} · {item.purok}
                </p>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Encoder: {item.assignedEncoderName} · Collected: {item.collectedAt} · {item.dataCompleteness}% complete
                </p>
                <Link
                  href={`/households/${item.householdId}?version=${item.version}`}
                  className="mt-3 inline-flex rounded-full bg-[var(--foreground)] px-3 py-2 text-sm font-medium text-white"
                  style={{ color: "#fff", WebkitTextFillColor: "#fff" }}
                >
                  Open household 360
                </Link>
              </div>

              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
                <form
                  action={`/api/reviews/${item.profileId}`}
                  method="post"
                  className="rounded-[18px] border border-[rgba(29,123,114,0.14)] bg-[rgba(29,123,114,0.06)] p-3"
                >
                  <input type="hidden" name="action" value="APPROVE" />
                  <label className="block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                    Review notes
                  </label>
                  <textarea
                    name="reviewNotes"
                    className="input-field mt-2 min-h-24"
                    placeholder="Optional reviewer note"
                  />
                  <button
                    type="submit"
                    className="mt-3 rounded-full bg-[var(--accent)] px-3 py-2 text-sm font-medium text-white"
                    style={{ color: "#fff", WebkitTextFillColor: "#fff" }}
                  >
                    Approve profile
                  </button>
                </form>

                <form
                  action={`/api/reviews/${item.profileId}`}
                  method="post"
                  className="rounded-[18px] border border-[rgba(180,79,37,0.14)] bg-[rgba(180,79,37,0.06)] p-3"
                >
                  <input type="hidden" name="action" value="RETURN" />
                  <label className="block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                    Return reason
                  </label>
                  <textarea
                    name="returnReason"
                    className="input-field mt-2 min-h-24"
                    placeholder="Required correction note"
                    required
                  />
                  <label className="mt-3 block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                    Reviewer notes
                  </label>
                  <textarea
                    name="reviewNotes"
                    className="input-field mt-2 min-h-20"
                    placeholder="Optional reviewer note"
                  />
                  <button
                    type="submit"
                    className="mt-3 rounded-full bg-[var(--alert)] px-3 py-2 text-sm font-medium text-white"
                    style={{ color: "#fff", WebkitTextFillColor: "#fff" }}
                  >
                    Return for correction
                  </button>
                </form>
              </div>
            </div>
          ))}

          {queue.length === 0 ? (
            <div className="rounded-[18px] bg-white/60 px-4 py-8 text-sm text-[var(--muted)]">
              No pending reviews in the current queue.
            </div>
          ) : null}
        </div>
      </SectionCard>
    </AppShell>
  );
}
