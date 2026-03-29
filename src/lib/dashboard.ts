import type { Household360, HouseholdRecord, UserRole } from "@/lib/domain";
import { getHouseholdDetail, listHouseholdRecords } from "@/lib/repository";
import { scoreHousehold } from "@/lib/risk";

type ScoredHousehold = Household360;

type DataQualityIssue = {
  householdId: string;
  title: string;
  severity: "high" | "medium" | "low";
  type:
    | "SIGNATURE_GAP"
    | "MISSING_CONTACT"
    | "DUPLICATE_ADDRESS"
    | "INCOMPLETE_ROSTER"
    | "LOW_COMPLETENESS";
};

function completenessForHousehold(household: HouseholdRecord) {
  const checks = [
    Boolean(household.profile.basicHousehold.headOfHousehold),
    Boolean(household.profile.basicHousehold.address),
    Boolean(household.profile.basicHousehold.contactNumber),
    Boolean(household.profile.basicHousehold.educationalBackground),
    Boolean(household.profile.basicHousehold.lastGradeCompleted),
    household.profile.members.length > 0,
    household.profile.consent.privacyNoticeAccepted,
    household.profile.consent.certificationAccepted,
    household.profile.consent.intervieweeSignaturePresent,
    household.profile.consent.interviewerSignaturePresent,
    Boolean(household.profile.healthNutrition.foodsUsuallyBought),
    household.profile.healthNutrition.foodStorage.length > 0,
    Boolean(household.profile.educationLivelihood.mainSourceOfIncome),
  ];

  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
}

function toHousehold360(household: HouseholdRecord): Household360 {
  const risk = scoreHousehold(household);

  return {
    household,
    risk,
    peopleCount: household.profile.members.length,
    openReferrals: household.referrals.filter((item) => item.status !== "CLOSED").length,
    pendingFollowUps: household.followUps.filter((item) => item.status !== "DONE").length,
    dataCompleteness: completenessForHousehold(household),
  };
}

function monthLabel(monthIndex: number) {
  return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
    monthIndex
  ];
}

function weekStartLabel(dateValue: string) {
  const date = new Date(`${dateValue}T00:00:00.000Z`);
  const day = date.getUTCDay();
  const adjustment = day === 0 ? -6 : 1 - day;
  date.setUTCDate(date.getUTCDate() + adjustment);
  return `${monthLabel(date.getUTCMonth())} ${String(date.getUTCDate()).padStart(2, "0")}`;
}

function dataQualityIssuesFromScored(scored: ScoredHousehold[]) {
  const issues: DataQualityIssue[] = [];
  const addressIndex = new Map<string, string>();

  for (const item of scored) {
    const household = item.household;
    const address = household.profile.basicHousehold.address.toLowerCase().trim();

    if (!household.profile.basicHousehold.contactNumber) {
      issues.push({
        householdId: household.id,
        title: "Missing contact number",
        severity: "medium",
        type: "MISSING_CONTACT",
      });
    }

    if (!household.profile.consent.intervieweeSignaturePresent) {
      issues.push({
        householdId: household.id,
        title: "Consent signature gap",
        severity: "high",
        type: "SIGNATURE_GAP",
      });
    }

    if (!household.profile.consent.interviewerSignaturePresent) {
      issues.push({
        householdId: household.id,
        title: "Interviewer signature gap",
        severity: "high",
        type: "SIGNATURE_GAP",
      });
    }

    if (household.profile.members.length < 2) {
      issues.push({
        householdId: household.id,
        title: "Possibly incomplete member roster",
        severity: "low",
        type: "INCOMPLETE_ROSTER",
      });
    }

    if (item.dataCompleteness < 85) {
      issues.push({
        householdId: household.id,
        title: "Data completeness below target",
        severity: "medium",
        type: "LOW_COMPLETENESS",
      });
    }

    if (addressIndex.has(address)) {
      issues.push({
        householdId: household.id,
        title: "Potential duplicate household address",
        severity: "high",
        type: "DUPLICATE_ADDRESS",
      });
    } else {
      addressIndex.set(address, household.id);
    }
  }

  return issues;
}

function executiveMetricsFromScored(scored: ScoredHousehold[]) {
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

function operationsMetricsFromScored(scored: ScoredHousehold[], issues: DataQualityIssue[]) {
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
        item.household.profile.review?.state === "PENDING" ||
        item.risk.band === "HIGH" ||
        item.dataCompleteness < 85,
    ).length,
    openReferrals: scored.reduce((sum, item) => sum + item.openReferrals, 0),
    followUpsDueThisWeek: scored.reduce((sum, item) => sum + item.pendingFollowUps, 0),
    dataQualityExceptions: issues.length,
  };
}

function bandBreakdownFromScored(scored: ScoredHousehold[]) {
  return [
    {
      label: "High",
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

function buildUrgentReason(item: ScoredHousehold) {
  if (item.risk.criticalFlags.length > 0) {
    return item.risk.criticalFlags[0];
  }

  if (item.household.profile.review?.state === "PENDING") {
    return "Pending reviewer action";
  }

  if (item.pendingFollowUps > 0) {
    return `${item.pendingFollowUps} follow-up item${item.pendingFollowUps === 1 ? "" : "s"} pending`;
  }

  if (item.openReferrals > 0) {
    return `${item.openReferrals} referral item${item.openReferrals === 1 ? "" : "s"} open`;
  }

  if (item.dataCompleteness < 85) {
    return "Profile completeness below target";
  }

  return "Routine operational watch";
}

async function loadScoredHouseholds() {
  const households = await listHouseholdRecords();
  return households.map(toHousehold360);
}

export async function getHousehold360(
  id: string,
  version?: number,
): Promise<Household360 | undefined> {
  const household = await getHouseholdDetail(id, version);
  return household ? toHousehold360(household) : undefined;
}

export async function getScoredHouseholds() {
  return loadScoredHouseholds();
}

export async function getExecutiveMetrics() {
  return executiveMetricsFromScored(await loadScoredHouseholds());
}

export async function getOperationsMetrics() {
  const scored = await loadScoredHouseholds();
  return operationsMetricsFromScored(scored, dataQualityIssuesFromScored(scored));
}

export async function getBandBreakdown() {
  return bandBreakdownFromScored(await loadScoredHouseholds());
}

export async function getStatusBreakdown() {
  const scored = await loadScoredHouseholds();

  return [
    {
      label: "Draft",
      value: scored.filter((item) => item.household.profile.status === "DRAFT").length,
      color: "var(--foreground)",
    },
    {
      label: "Submitted",
      value: scored.filter((item) => item.household.profile.status === "SUBMITTED").length,
      color: "var(--accent)",
    },
    {
      label: "Review",
      value: scored.filter((item) => item.household.profile.status === "UNDER_REVIEW").length,
      color: "var(--warning)",
    },
  ];
}

export async function getProfileActivitySeries() {
  const scored = await loadScoredHouseholds();
  const buckets = new Map<string, { week: string; draft: number; submitted: number; review: number }>();

  for (const item of scored) {
    const week = weekStartLabel(item.household.profile.collectedAt);

    if (!buckets.has(week)) {
      buckets.set(week, {
        week,
        draft: 0,
        submitted: 0,
        review: 0,
      });
    }

    const bucket = buckets.get(week);

    if (!bucket) {
      continue;
    }

    if (item.household.profile.status === "DRAFT") {
      bucket.draft += 1;
    } else if (item.household.profile.status === "SUBMITTED") {
      bucket.submitted += 1;
    } else {
      bucket.review += 1;
    }
  }

  return [...buckets.values()];
}

export async function getRiskByBarangay() {
  const scored = await loadScoredHouseholds();
  const groups = new Map<string, { barangay: string; high: number; elevated: number; stable: number }>();

  for (const item of scored) {
    if (!groups.has(item.household.barangay)) {
      groups.set(item.household.barangay, {
        barangay: item.household.barangay,
        high: 0,
        elevated: 0,
        stable: 0,
      });
    }

    const group = groups.get(item.household.barangay);

    if (!group) {
      continue;
    }

    if (item.risk.band === "HIGH") {
      group.high += 1;
    } else if (item.risk.band === "ELEVATED") {
      group.elevated += 1;
    } else {
      group.stable += 1;
    }
  }

  return [...groups.values()];
}

export async function getAssistanceMix() {
  const scored = await loadScoredHouseholds();
  const counts = new Map<string, number>([
    ["4Ps", 0],
    ["SAP", 0],
    ["Medical", 0],
    ["Food", 0],
    ["Other", 0],
  ]);

  for (const item of scored) {
    const assistance = item.household.profile.educationLivelihood.governmentAssistance;

    if (assistance.includes("4Ps")) {
      counts.set("4Ps", (counts.get("4Ps") ?? 0) + 1);
    }

    if (assistance.includes("SAP")) {
      counts.set("SAP", (counts.get("SAP") ?? 0) + 1);
    }

    if (assistance.includes("OTHER")) {
      counts.set("Other", (counts.get("Other") ?? 0) + 1);
    }

    for (const record of item.household.assistanceRecords) {
      const label =
        record.type === "4Ps"
          ? "4Ps"
          : record.type === "SAP"
            ? "SAP"
            : record.type === "MEDICAL"
              ? "Medical"
              : record.type === "FOOD"
                ? "Food"
                : "Other";
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((left, right) => right.value - left.value);
}

export async function getDataQualitySummary() {
  const scored = await loadScoredHouseholds();
  return { issues: dataQualityIssuesFromScored(scored) };
}

export async function getDataQualityBreakdown() {
  const issues = dataQualityIssuesFromScored(await loadScoredHouseholds());

  return [
    {
      label: "Signatures",
      value: issues.filter((item) => item.type === "SIGNATURE_GAP").length,
      color: "var(--alert)",
    },
    {
      label: "Contacts",
      value: issues.filter((item) => item.type === "MISSING_CONTACT").length,
      color: "var(--warning)",
    },
    {
      label: "Duplicates",
      value: issues.filter((item) => item.type === "DUPLICATE_ADDRESS").length,
      color: "var(--accent)",
    },
    {
      label: "Roster",
      value: issues.filter((item) => item.type === "INCOMPLETE_ROSTER").length,
      color: "#6f6a62",
    },
    {
      label: "Completeness",
      value: issues.filter((item) => item.type === "LOW_COMPLETENESS").length,
      color: "var(--foreground)",
    },
  ];
}

export async function getUrgentQueue(limit = 6) {
  const scored = await loadScoredHouseholds();

  return [...scored]
    .sort((left, right) => {
      if (right.risk.total !== left.risk.total) {
        return right.risk.total - left.risk.total;
      }

      if (right.pendingFollowUps !== left.pendingFollowUps) {
        return right.pendingFollowUps - left.pendingFollowUps;
      }

      return right.openReferrals - left.openReferrals;
    })
    .slice(0, limit)
    .map((item) => ({
      householdId: item.household.id,
      headOfHousehold: item.household.profile.basicHousehold.headOfHousehold,
      barangay: item.household.barangay,
      status: item.household.profile.status,
      band: item.risk.band,
      score: Math.round(item.risk.total),
      pendingFollowUps: item.pendingFollowUps,
      openReferrals: item.openReferrals,
      completeness: item.dataCompleteness,
      reason: buildUrgentReason(item),
    }));
}

export async function getDashboardSnapshot() {
  const scored = await loadScoredHouseholds();
  const issues = dataQualityIssuesFromScored(scored);

  return {
    executive: executiveMetricsFromScored(scored),
    operations: operationsMetricsFromScored(scored, issues),
    bandBreakdown: bandBreakdownFromScored(scored),
    dataQuality: { issues },
    statusBreakdown: [
      {
        label: "Draft",
        value: scored.filter((item) => item.household.profile.status === "DRAFT").length,
        color: "var(--foreground)",
      },
      {
        label: "Submitted",
        value: scored.filter((item) => item.household.profile.status === "SUBMITTED").length,
        color: "var(--accent)",
      },
      {
        label: "Review",
        value: scored.filter((item) => item.household.profile.status === "UNDER_REVIEW").length,
        color: "var(--warning)",
      },
    ],
    activitySeries: (() => {
      const buckets = new Map<
        string,
        { week: string; draft: number; submitted: number; review: number }
      >();

      for (const item of scored) {
        const week = weekStartLabel(item.household.profile.collectedAt);

        if (!buckets.has(week)) {
          buckets.set(week, { week, draft: 0, submitted: 0, review: 0 });
        }

        const bucket = buckets.get(week);

        if (!bucket) {
          continue;
        }

        if (item.household.profile.status === "DRAFT") {
          bucket.draft += 1;
        } else if (item.household.profile.status === "SUBMITTED") {
          bucket.submitted += 1;
        } else {
          bucket.review += 1;
        }
      }

      return [...buckets.values()];
    })(),
    riskByBarangay: (() => {
      const groups = new Map<
        string,
        { barangay: string; high: number; elevated: number; stable: number }
      >();

      for (const item of scored) {
        if (!groups.has(item.household.barangay)) {
          groups.set(item.household.barangay, {
            barangay: item.household.barangay,
            high: 0,
            elevated: 0,
            stable: 0,
          });
        }

        const group = groups.get(item.household.barangay);

        if (!group) {
          continue;
        }

        if (item.risk.band === "HIGH") {
          group.high += 1;
        } else if (item.risk.band === "ELEVATED") {
          group.elevated += 1;
        } else {
          group.stable += 1;
        }
      }

      return [...groups.values()];
    })(),
    assistanceMix: (() => {
      const counts = new Map<string, number>([
        ["4Ps", 0],
        ["SAP", 0],
        ["Medical", 0],
        ["Food", 0],
        ["Other", 0],
      ]);

      for (const item of scored) {
        const assistance = item.household.profile.educationLivelihood.governmentAssistance;

        if (assistance.includes("4Ps")) {
          counts.set("4Ps", (counts.get("4Ps") ?? 0) + 1);
        }

        if (assistance.includes("SAP")) {
          counts.set("SAP", (counts.get("SAP") ?? 0) + 1);
        }

        if (assistance.includes("OTHER")) {
          counts.set("Other", (counts.get("Other") ?? 0) + 1);
        }

        for (const record of item.household.assistanceRecords) {
          const label =
            record.type === "4Ps"
              ? "4Ps"
              : record.type === "SAP"
                ? "SAP"
                : record.type === "MEDICAL"
                  ? "Medical"
                  : record.type === "FOOD"
                    ? "Food"
                    : "Other";
          counts.set(label, (counts.get(label) ?? 0) + 1);
        }
      }

      return [...counts.entries()]
        .map(([label, value]) => ({ label, value }))
        .sort((left, right) => right.value - left.value);
    })(),
    qualityBreakdown: [
      {
        label: "Signatures",
        value: issues.filter((item) => item.type === "SIGNATURE_GAP").length,
        color: "var(--alert)",
      },
      {
        label: "Contacts",
        value: issues.filter((item) => item.type === "MISSING_CONTACT").length,
        color: "var(--warning)",
      },
      {
        label: "Duplicates",
        value: issues.filter((item) => item.type === "DUPLICATE_ADDRESS").length,
        color: "var(--accent)",
      },
      {
        label: "Roster",
        value: issues.filter((item) => item.type === "INCOMPLETE_ROSTER").length,
        color: "#6f6a62",
      },
      {
        label: "Completeness",
        value: issues.filter((item) => item.type === "LOW_COMPLETENESS").length,
        color: "var(--foreground)",
      },
    ],
    urgentQueue: [...scored]
      .sort((left, right) => {
        if (right.risk.total !== left.risk.total) {
          return right.risk.total - left.risk.total;
        }

        if (right.pendingFollowUps !== left.pendingFollowUps) {
          return right.pendingFollowUps - left.pendingFollowUps;
        }

        return right.openReferrals - left.openReferrals;
      })
      .slice(0, 6)
      .map((item) => ({
        householdId: item.household.id,
        headOfHousehold: item.household.profile.basicHousehold.headOfHousehold,
        barangay: item.household.barangay,
        status: item.household.profile.status,
        band: item.risk.band,
        score: Math.round(item.risk.total),
        pendingFollowUps: item.pendingFollowUps,
        openReferrals: item.openReferrals,
        completeness: item.dataCompleteness,
        reason: buildUrgentReason(item),
      })),
  };
}

export async function getAccessScopedHouseholds(role: UserRole) {
  const scored = await loadScoredHouseholds();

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
