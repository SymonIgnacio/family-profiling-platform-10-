import { households } from "@/lib/mock-data";
import type { Household360, HouseholdRecord, UserRole } from "@/lib/domain";
import { scoreHousehold } from "@/lib/risk";

function completenessForHousehold(household: HouseholdRecord) {
  const checks = [
    Boolean(household.profile.basicHousehold.headOfHousehold),
    Boolean(household.profile.basicHousehold.address),
    Boolean(household.profile.basicHousehold.contactNumber),
    household.profile.members.length > 0,
    household.profile.consent.privacyNoticeAccepted,
    household.profile.consent.certificationAccepted,
    household.profile.consent.intervieweeSignaturePresent,
    Boolean(household.profile.healthNutrition.foodsUsuallyBought),
    Boolean(household.profile.educationLivelihood.mainSourceOfIncome),
  ];

  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
}

export function getHousehold360(id: string): Household360 | undefined {
  const household = households.find((item) => item.id === id);

  if (!household) {
    return undefined;
  }

  const risk = scoreHousehold(household);
  const peopleCount = household.profile.members.length;

  return {
    household,
    risk,
    peopleCount,
    openReferrals: household.referrals.filter((item) => item.status !== "CLOSED").length,
    pendingFollowUps: household.followUps.filter((item) => item.status !== "DONE").length,
    dataCompleteness: completenessForHousehold(household),
  };
}

export function getScoredHouseholds() {
  return households.map((household) => getHousehold360(household.id)!);
}

export function getExecutiveMetrics() {
  const scored = getScoredHouseholds();

  return {
    householdsProfiled: scored.length,
    peopleProfiled: scored.reduce((sum, item) => sum + item.peopleCount, 0),
    highRiskHouseholds: scored.filter((item) => item.risk.band === "HIGH").length,
    unmetMedicalNeed: scored.filter(
      (item) => item.household.profile.healthNutrition.unmetMedicalNeed,
    ).length,
    outOfSchool: scored.filter(
      (item) => !item.household.profile.educationLivelihood.schoolAgeChildrenEnrolled,
    ).length,
    insufficientIncome: scored.filter(
      (item) => !item.household.profile.educationLivelihood.incomeSufficient,
    ).length,
    floodProne: scored.filter((item) => item.household.profile.housingSanitation.floodProne)
      .length,
    withSeniorsOrPwd: scored.filter(
      (item) =>
        item.household.profile.vulnerability.seniorPresent ||
        item.household.profile.vulnerability.pwdPresent,
    ).length,
  };
}

export function getOperationsMetrics() {
  const scored = getScoredHouseholds();

  return {
    newSubmissions: scored.filter(
      (item) => item.household.profile.status === "SUBMITTED",
    ).length,
    draftsAwaitingCompletion: scored.filter(
      (item) => item.household.profile.status === "DRAFT",
    ).length,
    recordsNeedingReview: scored.filter(
      (item) =>
        item.household.profile.status === "UNDER_REVIEW" ||
        item.risk.band === "HIGH" ||
        item.dataCompleteness < 85,
    ).length,
    openReferrals: scored.reduce((sum, item) => sum + item.openReferrals, 0),
    followUpsDueThisWeek: scored.reduce((sum, item) => sum + item.pendingFollowUps, 0),
    dataQualityExceptions: getDataQualitySummary().issues.length,
  };
}

export function getBandBreakdown() {
  const scored = getScoredHouseholds();

  return [
    {
      label: "High risk",
      count: scored.filter((item) => item.risk.band === "HIGH").length,
      color: "var(--alert)",
    },
    {
      label: "Elevated",
      count: scored.filter((item) => item.risk.band === "ELEVATED").length,
      color: "var(--warning)",
    },
    {
      label: "Stable",
      count: scored.filter((item) => item.risk.band === "STABLE").length,
      color: "var(--accent)",
    },
  ];
}

export function getDataQualitySummary() {
  const scored = getScoredHouseholds();
  const issues: {
    householdId: string;
    title: string;
    severity: "high" | "medium" | "low";
  }[] = [];

  const addressIndex = new Map<string, string>();

  for (const item of scored) {
    const household = item.household;
    const completeness = item.dataCompleteness;
    const address = household.profile.basicHousehold.address.toLowerCase();

    if (!household.profile.basicHousehold.contactNumber) {
      issues.push({
        householdId: household.id,
        title: "Missing contact number",
        severity: "medium",
      });
    }

    if (!household.profile.consent.intervieweeSignaturePresent) {
      issues.push({
        householdId: household.id,
        title: "Consent signature gap",
        severity: "high",
      });
    }

    if (household.profile.members.length < 2) {
      issues.push({
        householdId: household.id,
        title: "Possibly incomplete member roster",
        severity: "low",
      });
    }

    if (completeness < 85) {
      issues.push({
        householdId: household.id,
        title: "Data completeness below target",
        severity: "medium",
      });
    }

    if (addressIndex.has(address)) {
      issues.push({
        householdId: household.id,
        title: "Potential duplicate household address",
        severity: "high",
      });
    } else {
      addressIndex.set(address, household.id);
    }
  }

  return { issues };
}

export function getAccessScopedHouseholds(role: UserRole) {
  const scored = getScoredHouseholds();

  if (role === "ANALYST") {
    return scored.map((item) => ({
      ...item,
      household: {
        ...item.household,
        profile: {
          ...item.household.profile,
          basicHousehold: {
            ...item.household.profile.basicHousehold,
            headOfHousehold: "Masked household",
            address: "Barangay-level view only",
            contactNumber: "Restricted",
          },
        },
      },
    }));
  }

  return scored;
}
