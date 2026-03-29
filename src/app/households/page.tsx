import { AppShell } from "@/components/app-shell";
import { HouseholdTable } from "@/components/household-table";
import { SectionCard } from "@/components/section-card";
import { getCurrentUser } from "@/lib/auth";
import { getAccessScopedHouseholds } from "@/lib/dashboard";

export default async function HouseholdsPage() {
  const user = await getCurrentUser();
  const households = await getAccessScopedHouseholds(user.role);

  return (
    <AppShell
      currentPath="/households"
      eyebrow="Registry"
      title="Household portfolio and operational queue."
      description="Search and filter the registry without leaving the admin workflow. Analyst mode still masks direct household identifiers."
      user={user}
    >
      <SectionCard
        title="Active households"
        eyebrow="Household registry"
        description="Filter by risk band and submission status."
      >
        <HouseholdTable households={households} />
      </SectionCard>
    </AppShell>
  );
}
