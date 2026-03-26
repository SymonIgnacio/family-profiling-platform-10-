import { ArrowRight, ClipboardPenLine } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { BandBars } from "@/components/band-bars";
import { MetricCard } from "@/components/metric-card";
import { SectionCard } from "@/components/section-card";
import { StatusPill } from "@/components/status-pill";
import {
  getBandBreakdown,
  getDataQualitySummary,
  getExecutiveMetrics,
  getOperationsMetrics,
  getScoredHouseholds,
} from "@/lib/dashboard";
import { getCurrentUser } from "@/lib/auth";

export default async function Home() {
  const user = await getCurrentUser();
  const executive = getExecutiveMetrics();
  const operations = getOperationsMetrics();
  const bandBreakdown = getBandBreakdown();
  const dataQuality = getDataQualitySummary();
  const topHouseholds = [...getScoredHouseholds()]
    .sort((left, right) => right.risk.total - left.risk.total)
    .slice(0, 3);

  return (
    <AppShell
      currentPath="/"
      eyebrow="Operations-first dashboard"
      title="Barangay family intelligence, elevated beyond the PDF."
      description="This overview turns the paper profiling workflow into a live operations cockpit with risk scoring, case routing, quality controls, and spreadsheet-ready exchange points."
      user={user}
      action={
        <Link
          href="/intake"
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-medium text-[var(--foreground)]"
        >
          <ClipboardPenLine className="h-4 w-4" />
          New intake
        </Link>
      }
    >
      <div className="grid gap-5 xl:grid-cols-4">
        <MetricCard
          label="Households profiled"
          value={String(executive.householdsProfiled)}
          hint={`${executive.peopleProfiled} people captured across the active pilot registry.`}
        />
        <MetricCard
          label="High-risk households"
          value={String(executive.highRiskHouseholds)}
          hint="Critical vulnerability flags automatically push these households into review."
          accent="rust"
        />
        <MetricCard
          label="Open referrals"
          value={String(operations.openReferrals)}
          hint={`${operations.followUpsDueThisWeek} referrals and follow-ups need handling this week.`}
          accent="amber"
        />
        <MetricCard
          label="Data quality exceptions"
          value={String(operations.dataQualityExceptions)}
          hint="Missing signatures, contact gaps, and completeness issues are surfaced here."
          accent="teal"
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
        <SectionCard
          title="Vulnerability mix"
          eyebrow="Executive overview"
          description="Band distribution refreshes from the rule-based risk engine and highlights the intervention load."
        >
          <BandBars items={bandBreakdown} />
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <QuickStat
              label="Unmet medical need"
              value={executive.unmetMedicalNeed}
            />
            <QuickStat
              label="Out-of-school cases"
              value={executive.outOfSchool}
            />
            <QuickStat
              label="Income insufficient"
              value={executive.insufficientIncome}
            />
            <QuickStat label="Flood-prone homes" value={executive.floodProne} />
          </div>
        </SectionCard>

        <SectionCard
          title="Operational pulse"
          eyebrow="Current queue"
          description="Team workload is framed around intake completion, review status, active referrals, and quality debt."
        >
          <div className="grid gap-4 md:grid-cols-3">
            <QueueCard
              label="Drafts awaiting completion"
              value={operations.draftsAwaitingCompletion}
              tone="DRAFT"
            />
            <QueueCard
              label="Records needing review"
              value={operations.recordsNeedingReview}
              tone="UNDER_REVIEW"
            />
            <QueueCard
              label="New submissions"
              value={operations.newSubmissions}
              tone="SUBMITTED"
            />
          </div>
          <div className="mt-5 rounded-[24px] bg-[rgba(31,31,29,0.04)] p-4 text-sm text-[var(--muted)]">
            {operations.followUpsDueThisWeek} follow-up tasks are currently due or overdue.
            Keep the team focused on high-risk maternal health and non-enrollment cases first.
          </div>
        </SectionCard>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <SectionCard
          title="Priority households"
          eyebrow="Immediate action"
          description="Highest-scoring households are shown with the operational reason they are rising to the top."
        >
          <div className="space-y-4">
            {topHouseholds.map((household360) => (
              <Link
                key={household360.household.id}
                href={`/households/${household360.household.id}`}
                className="flex flex-col gap-4 rounded-[24px] border border-[rgba(31,31,29,0.08)] bg-white/70 p-5 transition hover:bg-white"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-display text-xl font-semibold">
                      {household360.household.profile.basicHousehold.headOfHousehold}
                    </p>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      {household360.household.id} · {household360.household.barangay} ·{" "}
                      {household360.household.profile.basicHousehold.address}
                    </p>
                  </div>
                  <StatusPill
                    label={household360.risk.band}
                    tone={household360.risk.band}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {household360.risk.criticalFlags.map((flag) => (
                    <span
                      key={flag}
                      className="metric-chip rounded-full px-3 py-1 text-xs text-[var(--foreground)]"
                    >
                      {flag}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent-strong)]">
                  Open household 360
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Data quality watchlist"
          eyebrow="Governance"
          description="Spot gaps before they distort analytics or block downstream referrals and exports."
        >
          <div className="space-y-3">
            {dataQuality.issues.map((issue, index) => (
              <div
                key={`${issue.householdId}-${index}`}
                className="rounded-[22px] border border-[rgba(31,31,29,0.08)] bg-white/70 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-[var(--foreground)]">{issue.title}</p>
                  <span className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
                    {issue.householdId}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Severity: {issue.severity}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </AppShell>
  );
}

function QuickStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[20px] bg-white/70 p-4">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className="mt-2 font-display text-3xl font-semibold">{value}</p>
    </div>
  );
}

function QueueCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "DRAFT" | "UNDER_REVIEW" | "SUBMITTED";
}) {
  return (
    <div className="rounded-[22px] bg-white/70 p-4">
      <StatusPill label={tone.replace("_", " ")} tone={tone} />
      <p className="mt-4 text-sm text-[var(--muted)]">{label}</p>
      <p className="mt-2 font-display text-4xl font-semibold">{value}</p>
    </div>
  );
}
