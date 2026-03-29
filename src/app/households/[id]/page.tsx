import Link from "next/link";
import { notFound } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { SectionCard } from "@/components/section-card";
import { StatusPill } from "@/components/status-pill";
import { getCurrentUser } from "@/lib/auth";
import { getHousehold360 } from "@/lib/dashboard";
import { canEditHousehold, canViewHouseholdPII, maskSensitiveValue } from "@/lib/permissions";

type HouseholdDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    version?: string;
  }>;
};

export default async function HouseholdDetailPage({
  params,
  searchParams,
}: HouseholdDetailPageProps) {
  const { id } = await params;
  const { version } = await searchParams;
  const user = await getCurrentUser();
  const household360 = await getHousehold360(id, version ? Number(version) : undefined);

  if (!household360) {
    notFound();
  }

  const { household, risk } = household360;
  const canSeePii = canViewHouseholdPII(user.role);
  const canEdit = canEditHousehold(user.role);

  return (
    <AppShell
      currentPath="/households"
      eyebrow="Household 360"
      title={`${maskSensitiveValue(
        household.profile.basicHousehold.headOfHousehold,
        user.role,
      )} · ${household.id}`}
      description="Latest profile, risk output, and active casework in one compact household view."
      user={user}
    >
      <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <SectionCard
          title="Profile summary"
          eyebrow="Current posture"
          description="Latest collected profile with access-aware masking for analyst users."
        >
          <div className="grid gap-3 md:grid-cols-2">
            <ProfileField
              label="Head of household"
              value={maskSensitiveValue(
                household.profile.basicHousehold.headOfHousehold,
                user.role,
              )}
            />
            <ProfileField
              label="Contact number"
              value={maskSensitiveValue(
                household.profile.basicHousehold.contactNumber,
                user.role,
              )}
            />
            <ProfileField label="Barangay" value={household.barangay} />
            <ProfileField label="Purok" value={household.purok} />
            <ProfileField
              label="Address"
              value={maskSensitiveValue(household.profile.basicHousehold.address, user.role)}
            />
            <ProfileField label="Encoder" value={household.assignedEncoderName} />
          </div>
          {!canSeePii ? (
            <p className="mt-3 text-sm text-[var(--alert)]">
              Analyst mode is masking direct household identifiers.
            </p>
          ) : null}
        </SectionCard>

        <SectionCard
          title="Risk engine"
          eyebrow="Rule-based vulnerability scoring"
          description="Critical flags accelerate the overall score and mark the household for active review."
        >
          <div className="flex flex-wrap items-center gap-3">
            <StatusPill label={risk.band} tone={risk.band} />
            <span className="font-display text-4xl font-semibold md:text-5xl">
              {Math.round(risk.total)}
            </span>
            <span className="text-sm text-[var(--muted)]">composite score</span>
          </div>
          <div className="mt-4 space-y-3">
            {Object.entries(risk.domainScores).map(([key, value]) => (
              <div key={key}>
                <div className="mb-1.5 flex items-center justify-between text-sm text-[var(--muted)]">
                  <span>{key}</span>
                  <span>{value}</span>
                </div>
                <div className="h-2.5 rounded-full bg-[rgba(31,31,29,0.08)]">
                  <div
                    className="h-2.5 rounded-full bg-[var(--accent)]"
                    style={{ width: `${value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {risk.criticalFlags.map((flag) => (
              <span
                key={flag}
                className="metric-chip rounded-full px-3 py-1 text-xs text-[var(--foreground)]"
              >
                {flag}
              </span>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1fr]">
        <SectionCard
          title="Version and review"
          eyebrow="Workflow"
          description="Track the current profile version, review outcome, and returned correction path."
        >
          <div className="flex flex-wrap gap-2">
            <StatusPill label={`v${household.profile.version}`} tone="DRAFT" />
            <StatusPill label={household.profile.status.replaceAll("_", " ")} tone={household.profile.status} />
            {household.profile.review ? (
              <StatusPill label={household.profile.review.state} tone={household.profile.review.state} />
            ) : null}
          </div>
          {household.profile.review?.returnReason ? (
            <p className="mt-3 rounded-[16px] bg-[rgba(180,79,37,0.08)] px-3 py-3 text-sm text-[var(--alert)]">
              Returned reason: {household.profile.review.returnReason}
            </p>
          ) : null}
          {household.profile.review?.reviewNotes ? (
            <p className="mt-3 text-sm text-[var(--muted)]">
              Reviewer notes: {household.profile.review.reviewNotes}
            </p>
          ) : null}
          {canEdit && household.profile.review?.state === "RETURNED" ? (
            <form
              action={`/api/profiles/${household.profile.id}/correction-draft`}
              method="post"
              className="mt-4"
            >
              <button
                type="submit"
                className="rounded-full bg-[var(--alert)] px-3 py-2 text-sm font-medium text-white"
                style={{ color: "#fff", WebkitTextFillColor: "#fff" }}
              >
                Create correction draft
              </button>
            </form>
          ) : null}
        </SectionCard>

        <SectionCard
          title="Profile history"
          eyebrow="Versions"
          description="Switch between versions without leaving the household view."
        >
          <div className="space-y-2">
            {household.profileHistory.map((profileVersion) => (
              <Link
                key={profileVersion.id}
                href={`/households/${household.id}?version=${profileVersion.version}`}
                className="flex items-center justify-between rounded-[16px] border border-[rgba(31,31,29,0.08)] bg-white/70 px-3 py-3"
              >
                <div>
                  <p className="font-medium text-[var(--foreground)]">Version {profileVersion.version}</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {profileVersion.collectedAt} · {profileVersion.status.replaceAll("_", " ")}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusPill label={profileVersion.status.replaceAll("_", " ")} tone={profileVersion.status} />
                  {profileVersion.review ? (
                    <StatusPill label={profileVersion.review.state} tone={profileVersion.review.state} />
                  ) : null}
                </div>
              </Link>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <SectionCard
          title="Family roster"
          eyebrow="Demographics"
          description="Roster data shown by relationship, age, schooling, and occupation."
        >
          <div className="space-y-3">
            {household.profile.members.map((member) => (
              <div
                key={member.id}
                className="grid gap-3 rounded-[18px] border border-[rgba(31,31,29,0.08)] bg-white/70 p-3.5 md:grid-cols-[1.2fr_0.5fr_1fr_1fr]"
              >
                <div>
                  <p className="font-medium text-[var(--foreground)]">
                    {canSeePii ? member.fullName : "Masked member"}
                  </p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {member.relationshipToHead}
                  </p>
                </div>
                <div className="text-sm text-[var(--foreground)]">{member.age}</div>
                <div className="text-sm text-[var(--muted)]">
                  {member.educationalAttainment}
                </div>
                <div className="text-sm text-[var(--muted)]">{member.occupation}</div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Operational context"
          eyebrow="Actions"
          description="Queue counts and last contact stay visible beside the profile."
        >
          <div className="space-y-3">
            <InfoTile label="Open referrals" value={String(household360.openReferrals)} />
            <InfoTile label="Pending follow-ups" value={String(household360.pendingFollowUps)} />
            <InfoTile label="Data completeness" value={`${household360.dataCompleteness}%`} />
            <InfoTile label="Last contact" value={household.lastContactAt} />
          </div>
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <SectionCard
          title="Assistance and referrals"
          eyebrow="Casework"
          description="Assistance history and active referrals on the same surface."
        >
          <div className="space-y-3">
            {household.assistanceRecords.map((record) => (
              <div
                key={record.id}
                className="rounded-[18px] border border-[rgba(31,31,29,0.08)] bg-white/70 p-3.5"
              >
                <p className="font-medium">{record.description}</p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {record.type} · {record.grantedAt} · {record.source}
                </p>
              </div>
            ))}
            {household.referrals.map((referral) => (
              <div
                key={referral.id}
                className="rounded-[18px] border border-[rgba(31,31,29,0.08)] bg-white/70 p-3.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{referral.title}</p>
                  <StatusPill label={referral.status} tone={referral.status} />
                </div>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Owner: {referral.owner} · Due: {referral.dueDate}
                </p>
                <p className="mt-2 text-sm text-[var(--muted)]">{referral.note}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Field observations"
          eyebrow="Latest narrative"
          description="Narrative context and follow-up notes remain attached to the household."
        >
          <div className="rounded-[18px] bg-white/70 p-4 text-sm leading-6 text-[var(--muted)]">
            {household.profile.vulnerability.finalObservation}
          </div>
          <div className="mt-4 space-y-3">
            {household.followUps.map((followUp) => (
              <div
                key={followUp.id}
                className="rounded-[18px] border border-[rgba(31,31,29,0.08)] bg-white/70 p-3.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-[var(--foreground)]">{followUp.note}</p>
                  <StatusPill label={followUp.status} tone={followUp.status} />
                </div>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Owner: {followUp.owner} · Scheduled: {followUp.scheduledAt}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </AppShell>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[18px] bg-white/70 p-3.5">
      <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">{label}</p>
      <p className="mt-2 text-sm font-medium text-[var(--foreground)]">{value}</p>
    </div>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[18px] bg-white/70 p-3.5">
      <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">{label}</p>
      <p className="mt-2 font-display text-[1.75rem] font-semibold">{value}</p>
    </div>
  );
}
