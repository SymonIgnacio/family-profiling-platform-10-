import { ArrowRight, ClipboardPenLine } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import {
  AssistanceMixChart,
  DataQualityChart,
  ProfileActivityChart,
  RiskByBarangayChart,
  StatusMixChart,
} from "@/components/dashboard/charts";
import { MetricCard } from "@/components/metric-card";
import { SectionCard } from "@/components/section-card";
import { StatusPill } from "@/components/status-pill";
import { getCurrentUser } from "@/lib/auth";
import { getDashboardSnapshot } from "@/lib/dashboard";

export default async function Home() {
  const [user, dashboard] = await Promise.all([getCurrentUser(), getDashboardSnapshot()]);

  return (
    <AppShell
      currentPath="/"
      eyebrow="Admin dashboard"
      title="Compact control view for profiling, risk, and follow-through."
      description="The dashboard is organized for daily admin review: workload first, then trend and quality signals, then the specific households that need intervention."
      user={user}
      action={
        <Link
          href="/intake"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm font-medium text-[var(--foreground)]"
        >
          <ClipboardPenLine className="h-4 w-4" />
          New intake
        </Link>
      }
    >
      <div className="grid gap-4 xl:grid-cols-5">
        <MetricCard
          label="Households"
          value={String(dashboard.executive.householdsProfiled)}
          hint={`${dashboard.executive.peopleProfiled} people in the current seed pilot.`}
        />
        <MetricCard
          label="High risk"
          value={String(dashboard.executive.highRiskHouseholds)}
          hint="Automatically elevated by the rule-based risk engine."
          accent="rust"
        />
        <MetricCard
          label="Open referrals"
          value={String(dashboard.operations.openReferrals)}
          hint={`${dashboard.operations.followUpsDueThisWeek} follow-ups still active.`}
          accent="amber"
        />
        <MetricCard
          label="Review queue"
          value={String(dashboard.operations.recordsNeedingReview)}
          hint="Includes under-review, high-risk, and low-completeness records."
        />
        <MetricCard
          label="Quality flags"
          value={String(dashboard.operations.dataQualityExceptions)}
          hint="Signature, contact, duplicate, roster, and completeness issues."
          accent="amber"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <SectionCard
          title="Urgent queue"
          eyebrow="Next action"
          description="Sorted by risk, pending work, and referral load."
        >
          <div className="divide-y divide-[rgba(31,31,29,0.06)]">
            {dashboard.urgentQueue.map((item) => (
              <Link
                key={item.householdId}
                href={`/households/${item.householdId}`}
                className="grid gap-3 px-1 py-3 md:grid-cols-[1.35fr_0.6fr_0.7fr_1fr] md:items-center"
              >
                <div>
                  <p className="font-display text-lg font-semibold text-[var(--foreground)]">
                    {item.headOfHousehold}
                  </p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {item.householdId} · {item.barangay}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusPill label={item.band} tone={item.band} />
                  <StatusPill label={item.status.replace("_", " ")} tone={item.status} />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                    Score
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold">{item.score}</p>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-[var(--foreground)]">{item.reason}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {item.openReferrals} referrals · {item.pendingFollowUps} follow-ups ·{" "}
                      {item.completeness}% complete
                    </p>
                  </div>
                  <ArrowRight className="hidden h-4 w-4 shrink-0 text-[var(--muted)] md:block" />
                </div>
              </Link>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Operational pressure"
          eyebrow="Workload"
          description="Minimal labels, just the counts the admin needs to route work."
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <PressureTile label="Drafts" value={dashboard.operations.draftsAwaitingCompletion} />
            <PressureTile label="Submitted" value={dashboard.operations.newSubmissions} />
            <PressureTile label="Review" value={dashboard.operations.recordsNeedingReview} />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <MiniStat
              label="Medical need"
              value={dashboard.executive.unmetMedicalNeed}
              tone="rust"
            />
            <MiniStat
              label="Out of school"
              value={dashboard.executive.outOfSchool}
              tone="amber"
            />
            <MiniStat
              label="Income gap"
              value={dashboard.executive.insufficientIncome}
              tone="amber"
            />
            <MiniStat
              label="Flood prone"
              value={dashboard.executive.floodProne}
              tone="teal"
            />
          </div>
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
        <SectionCard
          title="Profiles over time"
          eyebrow="Volume"
          description="Weekly intake activity grouped by workflow status."
        >
          <ProfileActivityChart data={dashboard.activitySeries} />
        </SectionCard>

        <SectionCard
          title="Status mix"
          eyebrow="Current state"
          description="Draft, submitted, and review records in the registry."
        >
          <StatusMixChart data={dashboard.statusBreakdown} />
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <SectionCard
          title="Risk by barangay"
          eyebrow="Distribution"
          description="High, elevated, and stable households side by side."
        >
          <RiskByBarangayChart data={dashboard.riskByBarangay} />
        </SectionCard>

        <SectionCard
          title="Assistance mix"
          eyebrow="Coverage"
          description="Government support and recorded interventions combined."
        >
          <AssistanceMixChart data={dashboard.assistanceMix} />
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <SectionCard
          title="Quality pattern"
          eyebrow="Governance"
          description="The main data-quality failure modes in the current registry."
        >
          <DataQualityChart data={dashboard.qualityBreakdown} />
        </SectionCard>

        <SectionCard
          title="Watchlist"
          eyebrow="Check before export"
          description="Top household-level issues that can distort analytics or block case handling."
        >
          <div className="grid gap-3 md:grid-cols-2">
            {dashboard.dataQuality.issues.slice(0, 8).map((issue, index) => (
              <div
                key={`${issue.householdId}-${index}`}
                className="rounded-[18px] border border-[var(--line)] bg-white/72 px-3.5 py-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-[var(--foreground)]">{issue.title}</p>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                    {issue.householdId}
                  </span>
                </div>
                <p className="mt-2 text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
                  {issue.severity}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </AppShell>
  );
}

function PressureTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[18px] border border-[var(--line)] bg-white/78 px-3.5 py-3">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--muted)]">{label}</p>
      <p className="mt-1.5 font-display text-3xl font-semibold text-[var(--foreground)]">
        {value}
      </p>
    </div>
  );
}

function MiniStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "teal" | "amber" | "rust";
}) {
  const dotColor =
    tone === "rust" ? "bg-[var(--alert)]" : tone === "amber" ? "bg-[var(--warning)]" : "bg-[var(--accent)]";

  return (
    <div className="rounded-[18px] border border-[var(--line)] bg-white/72 px-3.5 py-3">
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${dotColor}`} />
        <p className="text-sm text-[var(--foreground)]">{label}</p>
      </div>
      <p className="mt-2 font-display text-2xl font-semibold text-[var(--foreground)]">
        {value}
      </p>
    </div>
  );
}
