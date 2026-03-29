import {
  type HouseholdRecord,
  type ProfileStatus,
  type ReviewState,
} from "@/lib/domain";
import { listHouseholdRecords } from "@/lib/repository";

type FilterValue<T extends string> = T | "ALL";

export type DescriptiveAnalyticsFilters = {
  barangay?: FilterValue<string>;
  status?: FilterValue<ProfileStatus>;
  reviewState?: FilterValue<ReviewState>;
};

export type PercentageKpiTone = "teal" | "amber" | "rust";

export type PercentageKpi = {
  label: string;
  percent: number | null;
  numerator: number;
  denominator: number;
  hint: string;
  tone?: PercentageKpiTone;
};

export type AnalyticsValuePoint = {
  label: string;
  value: number;
  color?: string;
};

export type DescriptiveAnalyticsSnapshot = {
  barangays: string[];
  filters: DescriptiveAnalyticsFilters;
  overview: {
    households: number;
    members: number;
    reviewReady: number;
    barangaysInScope: number;
  };
  serviceKpis: PercentageKpi[];
  healthAndVulnerabilityKpis: PercentageKpi[];
  educationAndLivelihoodKpis: PercentageKpi[];
  healthAnalysis: {
    consultationBehavior: AnalyticsValuePoint[];
    prenatalMonitoring: AnalyticsValuePoint[];
    deliveryLocations: AnalyticsValuePoint[];
    deliveryAttendants: AnalyticsValuePoint[];
    sleepHours: AnalyticsValuePoint[];
    sleepDisruptors: AnalyticsValuePoint[];
  };
  environmentalAnalysis: {
    houseTypes: AnalyticsValuePoint[];
    waterSources: AnalyticsValuePoint[];
    wasteDisposal: AnalyticsValuePoint[];
    toiletAccess: AnalyticsValuePoint[];
    floodExposure: AnalyticsValuePoint[];
    floodAlertCoverage: AnalyticsValuePoint[];
    safetyFacilities: AnalyticsValuePoint[];
  };
  educationAndLivelihoodAnalysis: {
    enrollmentStatus: AnalyticsValuePoint[];
    nonEnrollmentReasons: AnalyticsValuePoint[];
    incomeSourceMix: AnalyticsValuePoint[];
    incomeSufficiency: AnalyticsValuePoint[];
    assistancePrograms: AnalyticsValuePoint[];
    organizationParticipation: AnalyticsValuePoint[];
  };
};

const HOUSE_TYPE_LABELS: Record<string, string> = {
  OWNED: "Owned",
  RENTED: "Rented",
  SHARED: "Shared",
};

const WATER_SOURCE_LABELS: Record<string, string> = {
  PIPED: "Piped",
  DELIVERED: "Delivered",
  WELL: "Well",
  RIVER_OR_OTHER: "River / other",
};

const WASTE_DISPOSAL_LABELS: Record<string, string> = {
  MUNICIPAL_SERVICE: "Municipal service",
  BURNED: "Burned",
  OPEN_DUMPING: "Open dumping",
};

const TOILET_FACILITY_LABELS: Record<string, string> = {
  OWNED: "Private toilet",
  SHARED: "Shared toilet",
};

const CONSULTED_CONTACT_LABELS: Record<string, string> = {
  RURAL_HEALTH_DOCTOR: "Rural health doctor",
  ALBOLARYO: "Albolaryo",
  NURSE: "Nurse",
  OTHER: "Other provider",
  SPIRITISTA: "Spiritista",
  PRIVATE_DOCTOR: "Private doctor",
  MIDWIFE: "Midwife",
};

const DELIVERY_LOCATION_LABELS: Record<string, string> = {
  AT_HOME: "At home",
  LYING_IN: "Lying-in clinic",
  HOSPITAL: "Hospital",
};

const DELIVERY_ATTENDANT_LABELS: Record<string, string> = {
  DOCTOR: "Doctor",
  MIDWIFE: "Midwife",
  OTHER: "Other attendant",
};

const SLEEP_DISRUPTOR_LABELS: Record<string, string> = {
  STRESS_OVERTHINKING: "Stress / overthinking",
  UNCOMFORTABLE: "Uncomfortable conditions",
  WORK: "Work schedule",
  OTHER: "Other disruptor",
};

const NON_ENROLLMENT_REASON_LABELS: Record<string, string> = {
  FINANCIAL: "Financial",
  DISTANCE: "Distance",
  HEALTH: "Health",
  WORKING: "Working",
  OTHER: "Other reason",
};

const GOVERNMENT_ASSISTANCE_LABELS: Record<string, string> = {
  "4Ps": "4Ps",
  SAP: "SAP",
  OTHER: "Other support",
  NONE: "No listed assistance",
};

function matchesFilters(
  household: HouseholdRecord,
  filters: DescriptiveAnalyticsFilters,
) {
  if (
    filters.barangay &&
    filters.barangay !== "ALL" &&
    household.barangay !== filters.barangay
  ) {
    return false;
  }

  if (
    filters.status &&
    filters.status !== "ALL" &&
    household.profile.status !== filters.status
  ) {
    return false;
  }

  if (
    filters.reviewState &&
    filters.reviewState !== "ALL" &&
    household.profile.review?.state !== filters.reviewState
  ) {
    return false;
  }

  return true;
}

function countWhere(
  households: HouseholdRecord[],
  predicate: (household: HouseholdRecord) => boolean,
) {
  return households.reduce(
    (total, household) => total + (predicate(household) ? 1 : 0),
    0,
  );
}

function isSafeWaterSource(waterSource: HouseholdRecord["profile"]["housingSanitation"]["waterSource"]) {
  return (
    waterSource === "PIPED" ||
    waterSource === "DELIVERED" ||
    waterSource === "WELL"
  );
}

function hasGovernmentAssistance(
  assistance: HouseholdRecord["profile"]["educationLivelihood"]["governmentAssistance"],
) {
  return assistance.some((entry) => entry !== "NONE");
}

function buildCoverageHint(
  numerator: number,
  denominator: number,
  emptyMessage: string,
  subject = "households",
) {
  if (denominator === 0) {
    return emptyMessage;
  }

  return `${numerator} of ${denominator} ${subject}`;
}

function toPercentageKpi(args: {
  label: string;
  numerator: number;
  denominator: number;
  emptyMessage: string;
  tone?: PercentageKpiTone;
  subject?: string;
}) {
  return {
    label: args.label,
    percent:
      args.denominator === 0
        ? null
        : Math.round((args.numerator / args.denominator) * 100),
    numerator: args.numerator,
    denominator: args.denominator,
    hint: buildCoverageHint(
      args.numerator,
      args.denominator,
      args.emptyMessage,
      args.subject,
    ),
    tone: args.tone,
  } satisfies PercentageKpi;
}

function toSortedValuePoints(
  values: Map<string, number>,
  labelMap?: Record<string, string>,
) {
  return [...values.entries()]
    .map(([label, value]) => ({
      label: labelMap?.[label] ?? humanizeLabel(label),
      value,
    }))
    .sort((left, right) => right.value - left.value);
}

function countByLabel(
  households: HouseholdRecord[],
  selector: (household: HouseholdRecord) => string | undefined,
  labelMap?: Record<string, string>,
) {
  const counts = new Map<string, number>();

  for (const household of households) {
    const label = selector(household) ?? "UNKNOWN";
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }

  return toSortedValuePoints(counts, labelMap);
}

function countManyByLabel(
  households: HouseholdRecord[],
  selector: (household: HouseholdRecord) => string[],
  labelMap?: Record<string, string>,
) {
  const counts = new Map<string, number>();

  for (const household of households) {
    for (const label of selector(household)) {
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
  }

  return toSortedValuePoints(counts, labelMap);
}

function sleepBucketLabel(hours: number) {
  if (hours <= 5) {
    return "5 hrs or less";
  }

  if (hours <= 7) {
    return "6-7 hrs";
  }

  return "8 hrs or more";
}

function incomeSourceBucket(source: string) {
  const normalized = source.toLowerCase();

  if (
    normalized.includes("construction") ||
    normalized.includes("labor") ||
    normalized.includes("wage")
  ) {
    return "Daily wage labor";
  }

  if (
    normalized.includes("farm") ||
    normalized.includes("seasonal") ||
    normalized.includes("harvest")
  ) {
    return "Seasonal agriculture";
  }

  if (
    normalized.includes("tricycle") ||
    normalized.includes("driver") ||
    normalized.includes("transport")
  ) {
    return "Transport services";
  }

  if (
    normalized.includes("store") ||
    normalized.includes("retail") ||
    normalized.includes("sari-sari")
  ) {
    return "Retail / small business";
  }

  if (
    normalized.includes("laundry") ||
    normalized.includes("tailor") ||
    normalized.includes("sewing")
  ) {
    return "Home services";
  }

  return "Other / unclassified";
}

function humanizeLabel(value: string) {
  return value
    .toLowerCase()
    .split(/[_\s/]+/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

export async function getDescriptiveAnalyticsSnapshot(
  filters: DescriptiveAnalyticsFilters,
): Promise<DescriptiveAnalyticsSnapshot> {
  const households = await listHouseholdRecords();
  const filtered = households.filter((household) => matchesFilters(household, filters));
  const floodProneHouseholds = filtered.filter(
    (household) => household.profile.housingSanitation.floodProne,
  );
  const householdsWithFloodUpdates = floodProneHouseholds.filter(
    (household) =>
      household.profile.housingSanitation.floodMonitoringChannel !== "NONE",
  );
  const recentBirthHouseholds = filtered.filter(
    (household) => household.profile.healthNutrition.recentBirth,
  );
  const pregnantHouseholds = filtered.filter(
    (household) => household.profile.healthNutrition.pregnantPresent,
  );
  const outOfSchoolHouseholds = filtered.filter(
    (household) =>
      !household.profile.educationLivelihood.schoolAgeChildrenEnrolled,
  );

  return {
    barangays: [...new Set(households.map((household) => household.barangay))].sort(),
    filters,
    overview: {
      households: filtered.length,
      members: filtered.reduce(
        (sum, household) => sum + household.profile.members.length,
        0,
      ),
      reviewReady: countWhere(
        filtered,
        (household) => household.profile.review?.state === "PENDING",
      ),
      barangaysInScope: new Set(filtered.map((household) => household.barangay))
        .size,
    },
    serviceKpis: [
      toPercentageKpi({
        label: "Electricity coverage",
        numerator: countWhere(
          filtered,
          (household) => household.profile.housingSanitation.hasElectricity,
        ),
        denominator: filtered.length,
        emptyMessage: "No households match the current filter.",
      }),
      toPercentageKpi({
        label: "Internet coverage",
        numerator: countWhere(
          filtered,
          (household) => household.profile.housingSanitation.hasInternet,
        ),
        denominator: filtered.length,
        emptyMessage: "No households match the current filter.",
      }),
      toPercentageKpi({
        label: "Safe water coverage",
        numerator: countWhere(
          filtered,
          (household) =>
            isSafeWaterSource(household.profile.housingSanitation.waterSource),
        ),
        denominator: filtered.length,
        emptyMessage: "No households match the current filter.",
      }),
      toPercentageKpi({
        label: "Private toilet access",
        numerator: countWhere(
          filtered,
          (household) =>
            household.profile.housingSanitation.toiletFacility === "OWNED",
        ),
        denominator: filtered.length,
        emptyMessage: "No households match the current filter.",
      }),
      toPercentageKpi({
        label: "Flood-prone households",
        numerator: floodProneHouseholds.length,
        denominator: filtered.length,
        emptyMessage: "No households match the current filter.",
        tone: "amber",
      }),
      toPercentageKpi({
        label: "Flood-update coverage",
        numerator: householdsWithFloodUpdates.length,
        denominator: floodProneHouseholds.length,
        emptyMessage: "No flood-prone households in the current filter.",
        tone: "teal",
        subject: "flood-prone households",
      }),
    ],
    healthAndVulnerabilityKpis: [
      toPercentageKpi({
        label: "Malnutrition prevalence",
        numerator: countWhere(
          filtered,
          (household) => household.profile.healthNutrition.signsOfMalnutrition,
        ),
        denominator: filtered.length,
        emptyMessage: "No households match the current filter.",
        tone: "rust",
      }),
      toPercentageKpi({
        label: "Healthcare access coverage",
        numerator: countWhere(
          filtered,
          (household) => household.profile.healthNutrition.accessToHealthcare,
        ),
        denominator: filtered.length,
        emptyMessage: "No households match the current filter.",
      }),
      toPercentageKpi({
        label: "Health insurance coverage",
        numerator: countWhere(
          filtered,
          (household) => household.profile.healthNutrition.hasHealthInsurance,
        ),
        denominator: filtered.length,
        emptyMessage: "No households match the current filter.",
      }),
      toPercentageKpi({
        label: "Households with illness",
        numerator: countWhere(
          filtered,
          (household) => household.profile.healthNutrition.illnessInHousehold,
        ),
        denominator: filtered.length,
        emptyMessage: "No households match the current filter.",
        tone: "amber",
      }),
      toPercentageKpi({
        label: "Pregnancy cases",
        numerator: pregnantHouseholds.length,
        denominator: filtered.length,
        emptyMessage: "No households match the current filter.",
      }),
      toPercentageKpi({
        label: "Recent births",
        numerator: recentBirthHouseholds.length,
        denominator: filtered.length,
        emptyMessage: "No households match the current filter.",
      }),
      toPercentageKpi({
        label: "Seniors present",
        numerator: countWhere(
          filtered,
          (household) => household.profile.vulnerability.seniorPresent,
        ),
        denominator: filtered.length,
        emptyMessage: "No households match the current filter.",
      }),
      toPercentageKpi({
        label: "PWD present",
        numerator: countWhere(
          filtered,
          (household) => household.profile.vulnerability.pwdPresent,
        ),
        denominator: filtered.length,
        emptyMessage: "No households match the current filter.",
      }),
    ],
    educationAndLivelihoodKpis: [
      toPercentageKpi({
        label: "School-age children enrolled",
        numerator: countWhere(
          filtered,
          (household) =>
            household.profile.educationLivelihood.schoolAgeChildrenEnrolled,
        ),
        denominator: filtered.length,
        emptyMessage: "No households match the current filter.",
      }),
      toPercentageKpi({
        label: "Insufficient income",
        numerator: countWhere(
          filtered,
          (household) =>
            !household.profile.educationLivelihood.incomeSufficient,
        ),
        denominator: filtered.length,
        emptyMessage: "No households match the current filter.",
        tone: "amber",
      }),
      toPercentageKpi({
        label: "Receiving government assistance",
        numerator: countWhere(filtered, (household) =>
          hasGovernmentAssistance(
            household.profile.educationLivelihood.governmentAssistance,
          ),
        ),
        denominator: filtered.length,
        emptyMessage: "No households match the current filter.",
      }),
    ],
    healthAnalysis: {
      consultationBehavior: countManyByLabel(
        filtered,
        (household) => household.profile.healthNutrition.firstConsultedContacts,
        CONSULTED_CONTACT_LABELS,
      ),
      prenatalMonitoring: [
        {
          label: "With prenatal supervision",
          value: countWhere(
            pregnantHouseholds,
            (household) => household.profile.healthNutrition.prenatalSupervision,
          ),
        },
        {
          label: "Without prenatal supervision",
          value: countWhere(
            pregnantHouseholds,
            (household) =>
              !household.profile.healthNutrition.prenatalSupervision,
          ),
        },
      ],
      deliveryLocations: countByLabel(
        recentBirthHouseholds,
        (household) => household.profile.healthNutrition.deliveryLocation,
        DELIVERY_LOCATION_LABELS,
      ),
      deliveryAttendants: countManyByLabel(
        recentBirthHouseholds,
        (household) => household.profile.healthNutrition.deliveryAttendants,
        DELIVERY_ATTENDANT_LABELS,
      ),
      sleepHours: countByLabel(
        filtered,
        (household) =>
          sleepBucketLabel(household.profile.healthNutrition.sleepHours),
      ),
      sleepDisruptors: countManyByLabel(
        filtered,
        (household) => household.profile.healthNutrition.sleepDisruptors,
        SLEEP_DISRUPTOR_LABELS,
      ),
    },
    environmentalAnalysis: {
      houseTypes: countByLabel(
        filtered,
        (household) => household.profile.housingSanitation.houseType,
        HOUSE_TYPE_LABELS,
      ),
      waterSources: countByLabel(
        filtered,
        (household) => household.profile.housingSanitation.waterSource,
        WATER_SOURCE_LABELS,
      ),
      wasteDisposal: countByLabel(
        filtered,
        (household) => household.profile.housingSanitation.wasteDisposal,
        WASTE_DISPOSAL_LABELS,
      ),
      toiletAccess: countByLabel(
        filtered,
        (household) => household.profile.housingSanitation.toiletFacility,
        TOILET_FACILITY_LABELS,
      ),
      floodExposure: [
        {
          label: "Flood-prone",
          value: floodProneHouseholds.length,
        },
        {
          label: "Not flood-prone",
          value: filtered.length - floodProneHouseholds.length,
        },
      ],
      floodAlertCoverage: [
        {
          label: "Receiving updates",
          value: householdsWithFloodUpdates.length,
        },
        {
          label: "No updates",
          value: floodProneHouseholds.length - householdsWithFloodUpdates.length,
        },
      ],
      safetyFacilities: [
        {
          label: "Solar lamp nearby",
          value: countWhere(
            filtered,
            (household) =>
              household.profile.housingSanitation.solarLampPostNearby,
          ),
        },
        {
          label: "CCTV present",
          value: countWhere(
            filtered,
            (household) => household.profile.housingSanitation.hasCctv,
          ),
        },
      ],
    },
    educationAndLivelihoodAnalysis: {
      enrollmentStatus: [
        {
          label: "School-age enrolled",
          value: filtered.length - outOfSchoolHouseholds.length,
        },
        {
          label: "Out of school",
          value: outOfSchoolHouseholds.length,
        },
      ],
      nonEnrollmentReasons: countManyByLabel(
        outOfSchoolHouseholds,
        (household) => household.profile.educationLivelihood.nonEnrollmentReasons,
        NON_ENROLLMENT_REASON_LABELS,
      ),
      incomeSourceMix: countByLabel(filtered, (household) =>
        incomeSourceBucket(
          household.profile.educationLivelihood.mainSourceOfIncome,
        ),
      ),
      incomeSufficiency: [
        {
          label: "Income sufficient",
          value: countWhere(
            filtered,
            (household) =>
              household.profile.educationLivelihood.incomeSufficient,
          ),
        },
        {
          label: "Income insufficient",
          value: countWhere(
            filtered,
            (household) =>
              !household.profile.educationLivelihood.incomeSufficient,
          ),
        },
      ],
      assistancePrograms: countManyByLabel(
        filtered,
        (household) => household.profile.educationLivelihood.governmentAssistance,
        GOVERNMENT_ASSISTANCE_LABELS,
      ),
      organizationParticipation: [
        {
          label: "In community groups",
          value: countWhere(
            filtered,
            (household) =>
              household.profile.socialParticipation.inCommunityOrganization,
          ),
        },
        {
          label: "Not participating",
          value: countWhere(
            filtered,
            (household) =>
              !household.profile.socialParticipation.inCommunityOrganization,
          ),
        },
      ],
    },
  };
}
