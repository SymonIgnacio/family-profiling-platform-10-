import { AppShell } from "@/components/app-shell";
import { SectionCard } from "@/components/section-card";
import { getCurrentUser } from "@/lib/auth";
import { listHouseholdRecords } from "@/lib/repository";

type AnalyticsPageProps = {
  searchParams: Promise<{
    barangay?: string;
    status?: string;
    reviewState?: string;
  }>;
};

export default async function AnalyticsPage({ searchParams }: AnalyticsPageProps) {
  const user = await getCurrentUser();
  const filters = await searchParams;
  const households = await listHouseholdRecords();
  const barangays = [...new Set(households.map((item) => item.barangay))].sort();

  const filtered = households.filter((item) => {
    if (filters.barangay && filters.barangay !== "ALL" && item.barangay !== filters.barangay) {
      return false;
    }

    if (filters.status && filters.status !== "ALL" && item.profile.status !== filters.status) {
      return false;
    }

    if (
      filters.reviewState &&
      filters.reviewState !== "ALL" &&
      item.profile.review?.state !== filters.reviewState
    ) {
      return false;
    }

    return true;
  });

  const housingCounts = countBy(filtered, (item) => item.profile.housingSanitation.houseType);
  const waterCounts = countBy(filtered, (item) => item.profile.housingSanitation.waterSource);
  const healthCounts = {
    unmetMedicalNeed: filtered.filter((item) => item.profile.healthNutrition.unmetMedicalNeed).length,
    noInsurance: filtered.filter((item) => !item.profile.healthNutrition.hasHealthInsurance).length,
    malnutritionFlags: filtered.filter((item) => item.profile.healthNutrition.signsOfMalnutrition).length,
  };
  const educationCounts = {
    outOfSchool: filtered.filter((item) => !item.profile.educationLivelihood.schoolAgeChildrenEnrolled).length,
    incomeInsufficient: filtered.filter((item) => !item.profile.educationLivelihood.incomeSufficient).length,
  };
  const socialCounts = {
    inCommunityGroups: filtered.filter((item) => item.profile.socialParticipation.inCommunityOrganization).length,
    seniors: filtered.filter((item) => item.profile.vulnerability.seniorPresent).length,
    pwd: filtered.filter((item) => item.profile.vulnerability.pwdPresent).length,
  };

  return (
    <AppShell
      currentPath="/analytics"
      eyebrow="Descriptive analytics"
      title="Community summaries by household, service, and vulnerability."
      description="This page keeps the original descriptive reporting goals visible beside the operations-first dashboard."
      user={user}
    >
      <SectionCard
        title="Filters"
        eyebrow="Scope"
        description="Use these to focus the descriptive summaries without leaving the page."
      >
        <form className="grid gap-3 md:grid-cols-3">
          <select name="barangay" defaultValue={filters.barangay ?? "ALL"} className="input-field">
            <option value="ALL">All barangays</option>
            {barangays.map((barangay) => (
              <option key={barangay} value={barangay}>
                {barangay}
              </option>
            ))}
          </select>
          <select name="status" defaultValue={filters.status ?? "ALL"} className="input-field">
            <option value="ALL">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under review</option>
          </select>
          <select name="reviewState" defaultValue={filters.reviewState ?? "ALL"} className="input-field">
            <option value="ALL">All review states</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="RETURNED">Returned</option>
          </select>
          <button type="submit" className="ink-on-dark inline-flex rounded-full bg-[var(--foreground)] px-4 py-2 text-sm font-medium text-white">
            Apply filters
          </button>
        </form>
      </SectionCard>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <SectionCard title="Household overview" eyebrow="Counts" description="Top-level descriptive totals for the selected scope.">
          <div className="grid gap-3 sm:grid-cols-3">
            <Metric label="Households" value={filtered.length} />
            <Metric label="Members" value={filtered.reduce((sum, item) => sum + item.profile.members.length, 0)} />
            <Metric label="Review-ready" value={filtered.filter((item) => item.profile.review?.state === "PENDING").length} />
          </div>
        </SectionCard>

        <SectionCard title="Housing and environment" eyebrow="Living conditions" description="House type and water access for the selected households.">
          <KeyValueList items={[...toEntries(housingCounts), ...toEntries(waterCounts)]} />
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <SectionCard title="Health and nutrition" eyebrow="Access" description="Health-related descriptive counts from the latest profiles.">
          <KeyValueList
            items={[
              ["Unmet medical need", healthCounts.unmetMedicalNeed],
              ["No health insurance", healthCounts.noInsurance],
              ["Malnutrition flags", healthCounts.malnutritionFlags],
            ]}
          />
        </SectionCard>

        <SectionCard title="Education and livelihood" eyebrow="Schooling and income" description="Education and income sufficiency indicators.">
          <KeyValueList
            items={[
              ["Out of school", educationCounts.outOfSchool],
              ["Income insufficient", educationCounts.incomeInsufficient],
            ]}
          />
        </SectionCard>

        <SectionCard title="Social participation and inclusion" eyebrow="Community context" description="Inclusion and social participation markers.">
          <KeyValueList
            items={[
              ["Community groups", socialCounts.inCommunityGroups],
              ["Senior present", socialCounts.seniors],
              ["PWD present", socialCounts.pwd],
            ]}
          />
        </SectionCard>
      </div>
    </AppShell>
  );
}

function countBy<T>(items: T[], selector: (item: T) => string) {
  return items.reduce<Record<string, number>>((accumulator, item) => {
    const key = selector(item) || "Unknown";
    accumulator[key] = (accumulator[key] ?? 0) + 1;
    return accumulator;
  }, {});
}

function toEntries(record: Record<string, number>) {
  return Object.entries(record).sort((left, right) => right[1] - left[1]);
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[18px] bg-white/70 p-3.5">
      <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">{label}</p>
      <p className="mt-2 font-display text-[1.75rem] font-semibold">{value}</p>
    </div>
  );
}

function KeyValueList({ items }: { items: Array<[string, number]> }) {
  return (
    <div className="space-y-2">
      {items.map(([label, value], index) => (
        <div
          key={`${label}-${index}`}
          className="flex items-center justify-between rounded-[16px] border border-[rgba(31,31,29,0.08)] bg-white/70 px-3 py-2"
        >
          <span className="text-sm text-[var(--foreground)]">{label}</span>
          <span className="text-sm font-semibold text-[var(--foreground)]">{value}</span>
        </div>
      ))}
    </div>
  );
}
