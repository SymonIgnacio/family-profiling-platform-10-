import {
  HorizontalValueChart,
  ValueDonutChart,
} from "@/components/dashboard/charts";
import { AppShell } from "@/components/app-shell";
import { SectionCard } from "@/components/section-card";
import { getCurrentUser } from "@/lib/auth";
import {
  getDescriptiveAnalyticsSnapshot,
  type AnalyticsValuePoint,
  type DescriptiveAnalyticsFilters,
  type PercentageKpi,
} from "@/lib/descriptive-analytics";

type AnalyticsPageProps = {
  searchParams: Promise<DescriptiveAnalyticsFilters>;
};

export default async function AnalyticsPage({
  searchParams,
}: AnalyticsPageProps) {
  const filters = await searchParams;
  const [user, snapshot] = await Promise.all([
    getCurrentUser(),
    getDescriptiveAnalyticsSnapshot(filters),
  ]);

  return (
    <AppShell
      currentPath="/analytics"
      eyebrow="Descriptive analytics"
      title="Community summaries aligned to the suggested KPI and analytics set."
      description="This page now complements the operations dashboard with descriptive household, service, health, environment, and livelihood reporting."
      user={user}
    >
      <SectionCard
        title="Filters"
        eyebrow="Scope"
        description="Use these to focus the descriptive summaries without leaving the page."
      >
        <form className="grid gap-3 md:grid-cols-4">
          <select
            name="barangay"
            defaultValue={snapshot.filters.barangay ?? "ALL"}
            className="input-field"
          >
            <option value="ALL">All barangays</option>
            {snapshot.barangays.map((barangay) => (
              <option key={barangay} value={barangay}>
                {barangay}
              </option>
            ))}
          </select>
          <select
            name="status"
            defaultValue={snapshot.filters.status ?? "ALL"}
            className="input-field"
          >
            <option value="ALL">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under review</option>
          </select>
          <select
            name="reviewState"
            defaultValue={snapshot.filters.reviewState ?? "ALL"}
            className="input-field"
          >
            <option value="ALL">All review states</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="RETURNED">Returned</option>
          </select>
          <button
            type="submit"
            className="ink-on-dark inline-flex rounded-full bg-[var(--foreground)] px-4 py-2 text-sm font-medium text-white"
          >
            Apply filters
          </button>
        </form>
      </SectionCard>

      <div className="mt-4 grid gap-4 xl:grid-cols-4">
        <CountMetric
          label="Households"
          value={snapshot.overview.households}
          hint="Current filtered household count."
        />
        <CountMetric
          label="Members"
          value={snapshot.overview.members}
          hint="All listed family members in scope."
        />
        <CountMetric
          label="Review-ready"
          value={snapshot.overview.reviewReady}
          hint="Profiles waiting on reviewer action."
        />
        <CountMetric
          label="Barangays in scope"
          value={snapshot.overview.barangaysInScope}
          hint="Distinct barangays represented after filtering."
        />
      </div>

      <SectionCard
        className="mt-4"
        title="Household Services Coverage"
        eyebrow="Suggested KPIs"
        description="Percentage-based service and environmental access indicators for the current scope."
      >
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {snapshot.serviceKpis.map((metric) => (
            <PercentageMetricCard key={metric.label} metric={metric} />
          ))}
        </div>
      </SectionCard>

      <SectionCard
        className="mt-4"
        title="Health and Vulnerability Coverage"
        eyebrow="Suggested KPIs"
        description="Percentage-based household health, pregnancy, illness, and vulnerability indicators."
      >
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {snapshot.healthAndVulnerabilityKpis.map((metric) => (
            <PercentageMetricCard key={metric.label} metric={metric} />
          ))}
        </div>
      </SectionCard>

      <SectionCard
        className="mt-4"
        title="Education and Livelihood Coverage"
        eyebrow="Suggested KPIs"
        description="Percentage-based enrollment, income, and assistance coverage using the current household-level form data."
      >
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {snapshot.educationAndLivelihoodKpis.map((metric) => (
            <PercentageMetricCard key={metric.label} metric={metric} />
          ))}
        </div>
      </SectionCard>

      <SectionCard
        className="mt-4"
        title="Health Analysis"
        eyebrow="Suggested charts"
        description="Consultation behavior, pregnancy monitoring, delivery details, and sleep patterns."
      >
        <div className="grid gap-4 xl:grid-cols-2">
          <ChartPanel
            title="Consultation behavior"
            description="First points of contact when households seek help."
            data={snapshot.healthAnalysis.consultationBehavior}
            chart="bar"
          />
          <ChartPanel
            title="Pregnancy monitoring"
            description="Pregnant households with and without prenatal supervision."
            data={snapshot.healthAnalysis.prenatalMonitoring}
            chart="donut"
            totalLabel="pregnancy cases"
          />
          <ChartPanel
            title="Delivery locations"
            description="Where recent births were recorded."
            data={snapshot.healthAnalysis.deliveryLocations}
            chart="donut"
            totalLabel="recent births"
          />
          <ChartPanel
            title="Delivery attendants"
            description="Who assisted recent births in the current scope."
            data={snapshot.healthAnalysis.deliveryAttendants}
            chart="bar"
          />
          <ChartPanel
            title="Sleep duration"
            description="Household-reported sleep-hour buckets."
            data={snapshot.healthAnalysis.sleepHours}
            chart="donut"
            totalLabel="reported"
          />
          <ChartPanel
            title="Sleep disruptors"
            description="Top causes of disrupted sleep in the latest profiles."
            data={snapshot.healthAnalysis.sleepDisruptors}
            chart="bar"
          />
        </div>
      </SectionCard>

      <SectionCard
        className="mt-4"
        title="Environmental Analysis"
        eyebrow="Suggested charts"
        description="Housing, water, sanitation, flood exposure, and safety facilities."
      >
        <div className="grid gap-4 xl:grid-cols-2">
          <ChartPanel
            title="House type"
            description="Ownership and shelter arrangement mix."
            data={snapshot.environmentalAnalysis.houseTypes}
            chart="donut"
            totalLabel="households"
          />
          <ChartPanel
            title="Water source"
            description="Primary household water-source mix."
            data={snapshot.environmentalAnalysis.waterSources}
            chart="bar"
          />
          <ChartPanel
            title="Waste disposal"
            description="Current disposal practices recorded in the profile."
            data={snapshot.environmentalAnalysis.wasteDisposal}
            chart="bar"
          />
          <ChartPanel
            title="Toilet access"
            description="Private versus shared toilet access."
            data={snapshot.environmentalAnalysis.toiletAccess}
            chart="donut"
            totalLabel="households"
          />
          <ChartPanel
            title="Flood exposure"
            description="Flood-prone households compared with the rest of the scope."
            data={snapshot.environmentalAnalysis.floodExposure}
            chart="donut"
            totalLabel="households"
          />
          <ChartPanel
            title="Flood alert coverage"
            description="Flood-prone households receiving updates versus those without alerts."
            data={snapshot.environmentalAnalysis.floodAlertCoverage}
            chart="bar"
          />
          <div className="xl:col-span-2">
            <ChartPanel
              title="Safety facilities"
              description="Coverage of nearby solar lamp posts and CCTV in the immediate environment."
              data={snapshot.environmentalAnalysis.safetyFacilities}
              chart="bar"
            />
          </div>
        </div>
      </SectionCard>

      <SectionCard
        className="mt-4"
        title="Education and Livelihood Analysis"
        eyebrow="Suggested charts"
        description="Enrollment, non-enrollment reasons, income mix, assistance programs, and organization participation."
      >
        <div className="grid gap-4 xl:grid-cols-2">
          <ChartPanel
            title="Enrollment status"
            description="Household-level school-enrollment indicator from the current form."
            data={snapshot.educationAndLivelihoodAnalysis.enrollmentStatus}
            chart="donut"
            totalLabel="households"
          />
          <ChartPanel
            title="Non-enrollment reasons"
            description="Reasons reported for households with out-of-school children."
            data={snapshot.educationAndLivelihoodAnalysis.nonEnrollmentReasons}
            chart="bar"
          />
          <ChartPanel
            title="Income source mix"
            description="Main sources of income bucketed into stable descriptive groups."
            data={snapshot.educationAndLivelihoodAnalysis.incomeSourceMix}
            chart="bar"
          />
          <ChartPanel
            title="Income sufficiency"
            description="Households reporting sufficient versus insufficient income."
            data={snapshot.educationAndLivelihoodAnalysis.incomeSufficiency}
            chart="donut"
            totalLabel="households"
          />
          <ChartPanel
            title="Assistance programs"
            description="Government assistance options selected in the household profiles."
            data={snapshot.educationAndLivelihoodAnalysis.assistancePrograms}
            chart="bar"
          />
          <ChartPanel
            title="Organization participation"
            description="Community-group participation in the current scope."
            data={snapshot.educationAndLivelihoodAnalysis.organizationParticipation}
            chart="donut"
            totalLabel="households"
          />
        </div>
      </SectionCard>
    </AppShell>
  );
}

function CountMetric({
  label,
  value,
  hint,
}: {
  label: string;
  value: number;
  hint: string;
}) {
  return (
    <div className="rounded-[18px] border border-[var(--line)] bg-white/78 p-3.5">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--muted)]">
        {label}
      </p>
      <p className="mt-1.5 font-display text-[1.95rem] font-semibold text-[var(--foreground)]">
        {value}
      </p>
      <p className="mt-2 text-xs leading-5 text-[var(--muted)]">{hint}</p>
    </div>
  );
}

function PercentageMetricCard({ metric }: { metric: PercentageKpi }) {
  const accentClass =
    metric.tone === "amber"
      ? "bg-[var(--warning)]"
      : metric.tone === "rust"
        ? "bg-[var(--alert)]"
        : "bg-[var(--accent)]";

  return (
    <div className="rounded-[18px] border border-[var(--line)] bg-white/78 p-3.5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
          {metric.label}
        </p>
        <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${accentClass}`} />
      </div>
      <p className="mt-2 font-display text-[1.9rem] font-semibold text-[var(--foreground)]">
        {metric.percent === null ? "—" : `${metric.percent}%`}
      </p>
      <p className="mt-2 text-xs leading-5 text-[var(--muted)]">{metric.hint}</p>
    </div>
  );
}

function ChartPanel({
  title,
  description,
  data,
  chart,
  totalLabel,
}: {
  title: string;
  description: string;
  data: AnalyticsValuePoint[];
  chart: "bar" | "donut";
  totalLabel?: string;
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="rounded-[18px] border border-[var(--line)] bg-white/72 p-3.5">
      <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
        {title}
      </p>
      <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">{description}</p>
      <div className="mt-4">
        {total === 0 ? (
          <ChartEmptyState />
        ) : chart === "donut" ? (
          <ValueDonutChart data={data} totalLabel={totalLabel ?? "records"} />
        ) : (
          <HorizontalValueChart data={data} />
        )}
      </div>
    </div>
  );
}

function ChartEmptyState() {
  return (
    <div className="flex h-48 items-center justify-center rounded-[18px] border border-dashed border-[var(--line)] bg-[rgba(255,255,255,0.45)] px-4 text-center text-sm text-[var(--muted)]">
      No applicable households in the current filter.
    </div>
  );
}
