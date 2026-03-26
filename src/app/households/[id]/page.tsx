import { notFound } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { SectionCard } from "@/components/section-card";
import { StatusPill } from "@/components/status-pill";
import { getCurrentUser } from "@/lib/auth";
import { getHousehold360 } from "@/lib/dashboard";
import { canViewHouseholdPII, maskSensitiveValue } from "@/lib/permissions";

type HouseholdDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function HouseholdDetailPage({
  params,
}: HouseholdDetailPageProps) {
  const { id } = await params;
  const user = await getCurrentUser();
  const household360 = getHousehold360(id);

  if (!household360) {
    notFound();
  }

  const { household, risk } = household360;
  const canSeePii = canViewHouseholdPII(user.role);

  return (
    <AppShell
      currentPath="/households"
      eyebrow="Household 360"
      title={`${maskSensitiveValue(
        household.profile.basicHousehold.headOfHousehold,
        user.role,
      )} · ${household.id}`}
      description="This view combines the latest profile snapshot, risk engine output, operational actions, and household-level context in one decision surface."
      user={user}
    >
      <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <SectionCard
          title="Profile summary"
          eyebrow="Current posture"
          description="Latest collected profile with access-aware masking for analyst users."
        >
          <div className="grid gap-4 md:grid-cols-2">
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
            <ProfileField
              label="Encoder"
              value={household.assignedEncoderName}
            />
          </div>
          {!canSeePii ? (
            <p className="mt-4 text-sm text-[var(--alert)]">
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
            <span className="font-display text-5xl font-semibold">{Math.round(risk.total)}</span>
            <span className="text-sm text-[var(--muted)]">composite score</span>
          </div>
          <div className="mt-5 space-y-3">
            {Object.entries(risk.domainScores).map(([key, value]) => (
              <div key={key}>
                <div className="mb-2 flex items-center justify-between text-sm text-[var(--muted)]">
                  <span>{key}</span>
                  <span>{value}</span>
                </div>
                <div className="h-3 rounded-full bg-[rgba(31,31,29,0.08)]">
                  <div
                    className="h-3 rounded-full bg-[var(--accent)]"
                    style={{ width: `${value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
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

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <SectionCard
          title="Family roster"
          eyebrow="Demographics"
          description="Roster data is shown per household member with relationship, age, and occupation."
        >
          <div className="space-y-3">
            {household.profile.members.map((member) => (
              <div
                key={member.id}
                className="grid gap-3 rounded-[22px] border border-[rgba(31,31,29,0.08)] bg-white/70 p-4 md:grid-cols-[1.2fr_0.5fr_1fr_1fr]"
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
          description="Live queue items keep case work attached to the household record."
        >
          <div className="space-y-4">
            <InfoTile label="Open referrals" value={String(household360.openReferrals)} />
            <InfoTile
              label="Pending follow-ups"
              value={String(household360.pendingFollowUps)}
            />
            <InfoTile
              label="Data completeness"
              value={`${household360.dataCompleteness}%`}
            />
            <InfoTile label="Last contact" value={household.lastContactAt} />
          </div>
        </SectionCard>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <SectionCard
          title="Assistance and referrals"
          eyebrow="Casework"
          description="Assistance history and open work stay attached to the household timeline."
        >
          <div className="space-y-4">
            {household.assistanceRecords.map((record) => (
              <div
                key={record.id}
                className="rounded-[22px] border border-[rgba(31,31,29,0.08)] bg-white/70 p-4"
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
                className="rounded-[22px] border border-[rgba(31,31,29,0.08)] bg-white/70 p-4"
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
          description="Qualitative notes stay visible alongside the structured profile so routing stays grounded in actual field context."
        >
          <div className="rounded-[24px] bg-white/70 p-5 text-sm leading-7 text-[var(--muted)]">
            {household.profile.vulnerability.finalObservation}
          </div>
          <div className="mt-5 space-y-3">
            {household.followUps.map((followUp) => (
              <div
                key={followUp.id}
                className="rounded-[22px] border border-[rgba(31,31,29,0.08)] bg-white/70 p-4"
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
    <div className="rounded-[20px] bg-white/70 p-4">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className="mt-2 text-sm font-medium text-[var(--foreground)]">{value}</p>
    </div>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[20px] bg-white/70 p-4">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className="mt-2 font-display text-3xl font-semibold">{value}</p>
    </div>
  );
}
