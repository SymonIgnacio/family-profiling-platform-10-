import { AppShell } from "@/components/app-shell";
import { HouseholdTable } from "@/components/household-table";
import { SectionCard } from "@/components/section-card";
import { getCurrentUser } from "@/lib/auth";
import { getAccessScopedHouseholds } from "@/lib/dashboard";

export default async function HouseholdsPage() {
  const user = await getCurrentUser();
  const households = getAccessScopedHouseholds(user.role);

  return (
    <AppShell
      currentPath="/households"
      eyebrow="Registry"
      title="Household portfolio and operational queue"
      description="Search, filter, and open any profiled household. The same table supports management review, encoder follow-through, and analyst-safe access."
      user={user}
    >
      <SectionCard
        title="Active household list"
        eyebrow="Household registry"
        description="Filter by risk band and submission status. Analyst mode automatically masks PII."
      >
        <HouseholdTable households={households} />
      </SectionCard>
    </AppShell>
  );
}
