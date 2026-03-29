import { cache } from "react";
import type { Prisma } from "@prisma/client";
import {
  AssistanceType as PrismaAssistanceType,
  ProfileStatus as PrismaProfileStatus,
  ReviewState as PrismaReviewState,
  UserRole as PrismaUserRole,
} from "@prisma/client";

import {
  DEMO_ROLE_COPY,
  type AssistanceType,
  type AuditLogEntry,
  type BasicHouseholdSection,
  type ConsentSection,
  type DemoUser,
  type FloodMonitoringChannel,
  type GovernmentAssistanceOption,
  type HeadCivilStatus,
  type HouseholdProfile,
  type HouseholdRecord,
  type ImportBatchRecord,
  type ProfileReview,
  type ReviewState,
  type SectorTag,
  type UserRole,
  type WasteDisposal,
  type WaterSource,
} from "@/lib/domain";
import { prisma } from "@/lib/prisma";
import { scoreHousehold } from "@/lib/risk";

export type AppUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organizationId: string;
  organizationName: string;
};

export type IntakeSubmission = {
  status?: "DRAFT" | "SUBMITTED";
  savedAt?: string;
  basicHousehold: HouseholdProfile["basicHousehold"];
  members: HouseholdProfile["members"];
  housingSanitation: HouseholdProfile["housingSanitation"];
  healthNutrition: HouseholdProfile["healthNutrition"];
  educationLivelihood: HouseholdProfile["educationLivelihood"];
  socialParticipation: HouseholdProfile["socialParticipation"];
  vulnerability: HouseholdProfile["vulnerability"];
  consent: HouseholdProfile["consent"];
};

export type ImportCommitRecord = {
  householdId: string;
  barangay: string;
  purok: string;
  assignedEncoderName?: string;
  desiredStatus?: "DRAFT" | "SUBMITTED" | "UNDER_REVIEW";
  submission: IntakeSubmission;
};

export type ReviewerQueueItem = {
  householdId: string;
  profileId: string;
  version: number;
  headOfHousehold: string;
  barangay: string;
  purok: string;
  assignedEncoderName: string;
  status: HouseholdProfile["status"];
  reviewState: ReviewState;
  collectedAt: string;
  band: "HIGH" | "ELEVATED" | "STABLE";
  dataCompleteness: number;
  returnReason?: string;
};

export type AdminUserRecord = {
  id: string;
  name: string;
  email: string;
  organizationName: string;
  roles: UserRole[];
};

const profileInclude = {
  housingSanitation: true,
  healthNutrition: true,
  educationLivelihood: true,
  socialParticipation: true,
  vulnerability: true,
  vulnerabilityFlags: true,
  consentRecords: {
    orderBy: {
      dateAccomplished: "desc",
    },
    take: 1,
  },
  members: {
    orderBy: {
      fullName: "asc",
    },
  },
  review: {
    include: {
      reviewedBy: true,
    },
  },
} satisfies Prisma.HouseholdProfileInclude;

const householdListInclude = {
  organization: true,
  assignedEncoder: true,
  assistanceRecords: {
    orderBy: {
      grantedAt: "desc",
    },
  },
  referrals: {
    include: {
      owner: true,
    },
    orderBy: {
      dueDate: "asc",
    },
  },
  followUps: {
    include: {
      owner: true,
    },
    orderBy: {
      scheduledAt: "asc",
    },
  },
  profiles: {
    orderBy: {
      version: "desc",
    },
    take: 1,
    include: profileInclude,
  },
} satisfies Prisma.HouseholdInclude;

const householdDetailInclude = {
  organization: true,
  assignedEncoder: true,
  assistanceRecords: {
    orderBy: {
      grantedAt: "desc",
    },
  },
  referrals: {
    include: {
      owner: true,
    },
    orderBy: {
      dueDate: "asc",
    },
  },
  followUps: {
    include: {
      owner: true,
    },
    orderBy: {
      scheduledAt: "asc",
    },
  },
  profiles: {
    orderBy: {
      version: "desc",
    },
    include: profileInclude,
  },
} satisfies Prisma.HouseholdInclude;

const editableProfileInclude = {
  household: {
    include: {
      organization: true,
      assignedEncoder: true,
    },
  },
  housingSanitation: true,
  healthNutrition: true,
  educationLivelihood: true,
  socialParticipation: true,
  vulnerability: true,
  vulnerabilityFlags: true,
  consentRecords: {
    orderBy: {
      dateAccomplished: "desc",
    },
    take: 1,
  },
  members: {
    orderBy: {
      fullName: "asc",
    },
  },
  review: {
    include: {
      reviewedBy: true,
    },
  },
} satisfies Prisma.HouseholdProfileInclude;

type HouseholdListRow = Prisma.HouseholdGetPayload<{
  include: typeof householdListInclude;
}>;

type HouseholdDetailRow = Prisma.HouseholdGetPayload<{
  include: typeof householdDetailInclude;
}>;

type ProfileRow = Prisma.HouseholdProfileGetPayload<{
  include: typeof editableProfileInclude;
}>;

type UserWithRole = Prisma.UserGetPayload<{
  include: {
    organization: true;
    userRoles: {
      include: {
        role: true;
      };
    };
  };
}>;

const rolePriority: UserRole[] = [
  "ADMIN",
  "PROGRAM_MANAGER",
  "PARTNER_ENCODER",
  "ANALYST",
];

const sectorTagAliases = new Map<string, SectorTag>([
  ["INDIGENOUS PEOPLES", "INDIGENOUS_PEOPLES"],
  ["INDIGENOUS_PEOPLES", "INDIGENOUS_PEOPLES"],
  ["IP", "INDIGENOUS_PEOPLES"],
  ["URBAN POOR", "URBAN_POOR"],
  ["URBAN_POOR", "URBAN_POOR"],
  ["MIGRANTS", "MIGRANTS"],
  ["OTHER", "OTHER"],
]);

function formatDate(value: Date | string | null | undefined) {
  if (!value) {
    return undefined;
  }

  return new Date(value).toISOString().slice(0, 10);
}

function parseFlexibleDate(value?: string) {
  if (!value) {
    return new Date();
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return new Date();
  }

  return parsed;
}

function toStringArray(value: Prisma.JsonValue | null | undefined) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((entry) => String(entry).trim())
    .filter(Boolean);
}

function toFirstString(value: Prisma.JsonValue | null | undefined) {
  const values = toStringArray(value);
  return values.length > 0 ? values.join(", ") : undefined;
}

function toAssistanceType(value: PrismaAssistanceType): AssistanceType {
  if (value === "FOUR_PS") {
    return "4Ps";
  }

  return value;
}

function toUserRole(value: PrismaUserRole): UserRole {
  return value;
}

function toProfileStatus(value: PrismaProfileStatus) {
  return value;
}

function toReviewState(value: PrismaReviewState): ReviewState {
  return value;
}

function toSex(value: unknown): HouseholdProfile["basicHousehold"]["sex"] {
  if (value === "MALE" || value === "FEMALE") {
    return value;
  }

  return "UNSPECIFIED";
}

function toHeadCivilStatus(value: unknown): HeadCivilStatus {
  if (
    value === "SINGLE" ||
    value === "MARRIED" ||
    value === "OTHER" ||
    value === "UNKNOWN"
  ) {
    return value;
  }

  return "UNKNOWN";
}

function normalizeSectorTags(value: unknown) {
  if (!Array.isArray(value)) {
    return [] as SectorTag[];
  }

  return value
    .map((entry) => String(entry))
    .map(
      (entry) =>
        sectorTagAliases.get(entry) ??
        sectorTagAliases.get(entry.replace(/_/g, " ")) ??
        entry,
    )
    .filter(
      (entry): entry is SectorTag =>
        entry === "INDIGENOUS_PEOPLES" ||
        entry === "URBAN_POOR" ||
        entry === "MIGRANTS" ||
        entry === "OTHER",
    );
}

function normalizeBasicHousehold(value: Prisma.JsonValue): BasicHouseholdSection {
  const source =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};

  return {
    headOfHousehold: String(source.headOfHousehold ?? ""),
    address: String(source.address ?? ""),
    civilStatus: toHeadCivilStatus(source.civilStatus),
    civilStatusOther:
      typeof source.civilStatusOther === "string" && source.civilStatusOther.trim()
        ? source.civilStatusOther
        : undefined,
    sex: toSex(source.sex),
    contactNumber: String(source.contactNumber ?? ""),
    educationalBackground: String(source.educationalBackground ?? ""),
    lastGradeCompleted: String(source.lastGradeCompleted ?? ""),
    sectorTags: normalizeSectorTags(source.sectorTags),
    sectorOther:
      typeof source.sectorOther === "string" && source.sectorOther.trim()
        ? source.sectorOther
        : undefined,
  };
}

function resolveRole(user: UserWithRole): UserRole {
  const assignedRoles = user.userRoles.map((entry) => toUserRole(entry.role.name));

  return rolePriority.find((role) => assignedRoles.includes(role)) ?? "PROGRAM_MANAGER";
}

function mapUser(user: UserWithRole): AppUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: resolveRole(user),
    organizationId: user.organizationId,
    organizationName: user.organization.name,
  };
}

function mapReview(review: ProfileRow["review"] | HouseholdDetailRow["profiles"][number]["review"]) {
  if (!review) {
    return undefined;
  }

  const mapped: ProfileReview = {
    id: review.id,
    state: toReviewState(review.state),
    reviewedById: review.reviewedById ?? undefined,
    reviewedByName: review.reviewedBy?.name ?? undefined,
    reviewNotes: review.reviewNotes ?? undefined,
    returnReason: review.returnReason ?? undefined,
    reviewedAt: formatDate(review.reviewedAt),
    createdAt: formatDate(review.createdAt) ?? "",
    updatedAt: formatDate(review.updatedAt) ?? "",
  };

  return mapped;
}

function buildDefaultConsent(
  profile: ProfileRow | HouseholdDetailRow["profiles"][number],
  basicHousehold: BasicHouseholdSection,
  assignedEncoderName: string,
): ConsentSection {
  const consentRecord = profile.consentRecords[0];

  return {
    intervieweeName: consentRecord?.intervieweeName ?? basicHousehold.headOfHousehold,
    intervieweeSignaturePresent: consentRecord?.intervieweeSignaturePresent ?? false,
    interviewerName: consentRecord?.interviewerName ?? assignedEncoderName,
    interviewerSignaturePresent: consentRecord?.interviewerSignaturePresent ?? false,
    designation: consentRecord?.designation ?? "",
    affiliation: consentRecord?.affiliation ?? undefined,
    dateAccomplished:
      formatDate(consentRecord?.dateAccomplished) ??
      formatDate(profile.collectedAt) ??
      "",
    privacyNoticeAccepted: consentRecord?.privacyNoticeAccepted ?? false,
    certificationAccepted: consentRecord?.certificationAccepted ?? false,
  };
}

function mapProfile(
  profile: ProfileRow | HouseholdDetailRow["profiles"][number],
  assignedEncoderName: string,
): HouseholdProfile {
  const basicHousehold = normalizeBasicHousehold(profile.basicHousehold);

  return {
    id: profile.id,
    version: profile.version,
    status: toProfileStatus(profile.status),
    collectedAt: formatDate(profile.collectedAt) ?? "",
    submittedAt: formatDate(profile.submittedAt),
    basicHousehold,
    members: profile.members.map((member) => ({
      id: member.id,
      fullName: member.fullName,
      sex: toSex(member.sex),
      age: member.age,
      relationshipToHead: member.relationshipToHead,
      civilStatus: member.civilStatus,
      educationalAttainment: member.educationalAttainment,
      occupation: member.occupation,
      monthlyIncome: Number(member.monthlyIncome),
    })),
    housingSanitation: {
      houseType:
        (profile.housingSanitation?.houseType as HouseholdProfile["housingSanitation"]["houseType"]) ??
        "OWNED",
      hasElectricity: profile.housingSanitation?.hasElectricity ?? false,
      hasInternet: profile.housingSanitation?.hasInternet ?? false,
      wasteDisposal:
        (profile.housingSanitation?.wasteDisposal as WasteDisposal) ??
        "MUNICIPAL_SERVICE",
      waterSource: (profile.housingSanitation?.waterSource as WaterSource) ?? "PIPED",
      waterSourceOther: profile.housingSanitation?.waterSourceOther ?? undefined,
      toiletFacility:
        (profile.housingSanitation?.toiletFacility as HouseholdProfile["housingSanitation"]["toiletFacility"]) ??
        "OWNED",
      backgroundGardening: toStringArray(
        profile.housingSanitation?.backgroundGardening,
      ) as HouseholdProfile["housingSanitation"]["backgroundGardening"],
      backgroundOther: profile.housingSanitation?.backgroundOther ?? undefined,
      pets: toStringArray(
        profile.housingSanitation?.pets,
      ) as HouseholdProfile["housingSanitation"]["pets"],
      petOther: profile.housingSanitation?.petOther ?? undefined,
      floodProne: profile.housingSanitation?.floodProne ?? false,
      floodMonitoringChannel:
        (profile.housingSanitation?.floodMonitoringChannel as FloodMonitoringChannel) ??
        "NONE",
      solarLampPostNearby: profile.housingSanitation?.solarLampPostNearby ?? false,
      hasCctv: profile.housingSanitation?.hasCctv ?? false,
    },
    healthNutrition: {
      mealsPerDay: profile.healthNutrition?.mealsPerDay ?? 0,
      signsOfMalnutrition: profile.healthNutrition?.signsOfMalnutrition ?? false,
      weeklyFoodBudget: Number(profile.healthNutrition?.weeklyFoodBudget ?? 0),
      foodsUsuallyBought: profile.healthNutrition?.foodsUsuallyBought ?? "",
      childSnackFoods: profile.healthNutrition?.childSnackFoods ?? "",
      foodStorage: toStringArray(
        profile.healthNutrition?.foodStorage,
      ) as HouseholdProfile["healthNutrition"]["foodStorage"],
      foodStorageOther: profile.healthNutrition?.foodStorageOther ?? undefined,
      facilityUsageMoments: toStringArray(
        profile.healthNutrition?.facilityUsageMoments,
      ) as HouseholdProfile["healthNutrition"]["facilityUsageMoments"],
      facilityUsageOther: profile.healthNutrition?.facilityUsageOther ?? undefined,
      firstConsultedContacts: toStringArray(
        profile.healthNutrition?.firstConsultedContacts,
      ) as HouseholdProfile["healthNutrition"]["firstConsultedContacts"],
      firstConsultedOther: profile.healthNutrition?.firstConsultedOther ?? undefined,
      unmetMedicalNeed: profile.healthNutrition?.unmetMedicalNeed ?? false,
      unmetMedicalReasons: toStringArray(
        profile.healthNutrition?.unmetMedicalReasons,
      ) as HouseholdProfile["healthNutrition"]["unmetMedicalReasons"],
      unmetMedicalReasonOther:
        profile.healthNutrition?.unmetMedicalReasonOther ?? undefined,
      accessToHealthcare: profile.healthNutrition?.accessToHealthcare ?? false,
      hasHealthInsurance: profile.healthNutrition?.hasHealthInsurance ?? false,
      illnessInHousehold: profile.healthNutrition?.illnessInHousehold ?? false,
      illnessDetails: profile.healthNutrition?.illnessDetails ?? undefined,
      pregnantPresent: profile.healthNutrition?.pregnantPresent ?? false,
      pregnancyAge: profile.healthNutrition?.pregnancyAge ?? undefined,
      prenatalSupervision: profile.healthNutrition?.prenatalSupervision ?? false,
      prenatalSupervisor: profile.healthNutrition?.prenatalSupervisor ?? undefined,
      recentBirth: profile.healthNutrition?.recentBirth ?? false,
      deliveryAttendants: toStringArray(
        profile.healthNutrition?.deliveryAttendants,
      ) as HouseholdProfile["healthNutrition"]["deliveryAttendants"],
      deliveryAttendantOther:
        profile.healthNutrition?.deliveryAttendantOther ?? undefined,
      deliveryLocation:
        (profile.healthNutrition?.deliveryLocation as HouseholdProfile["healthNutrition"]["deliveryLocation"]) ??
        undefined,
      babyVaccinationDetails:
        profile.healthNutrition?.babyVaccinationDetails ?? undefined,
      sleepHours: profile.healthNutrition?.sleepHours ?? 0,
      sleepHoursOther: profile.healthNutrition?.sleepHoursOther ?? undefined,
      sleepDisruptors: toStringArray(
        profile.healthNutrition?.sleepDisruptors,
      ) as HouseholdProfile["healthNutrition"]["sleepDisruptors"],
      sleepDisruptorOther: profile.healthNutrition?.sleepDisruptorOther ?? undefined,
    },
    educationLivelihood: {
      schoolAgeChildrenEnrolled:
        profile.educationLivelihood?.schoolAgeChildrenEnrolled ?? true,
      nonEnrollmentReasons: toStringArray(
        profile.educationLivelihood?.nonEnrollmentReasons,
      ) as HouseholdProfile["educationLivelihood"]["nonEnrollmentReasons"],
      nonEnrollmentReasonOther:
        profile.educationLivelihood?.nonEnrollmentReasonOther ?? undefined,
      mainSourceOfIncome: profile.educationLivelihood?.mainSourceOfIncome ?? "",
      incomeSufficient: profile.educationLivelihood?.incomeSufficient ?? false,
      governmentAssistance: toStringArray(
        profile.educationLivelihood?.governmentAssistance,
      ) as GovernmentAssistanceOption[],
      governmentAssistanceOther:
        profile.educationLivelihood?.governmentAssistanceOther ?? undefined,
    },
    socialParticipation: {
      inCommunityOrganization: profile.socialParticipation?.inCommunityOrganization ?? false,
      communityOrganizationDetails:
        toFirstString(profile.socialParticipation?.organizationNames) ?? undefined,
    },
    vulnerability: {
      seniorPresent: profile.vulnerability?.seniorPresent ?? false,
      pwdPresent: profile.vulnerability?.pwdPresent ?? false,
      pwdDetails: profile.vulnerability?.pwdDetails ?? undefined,
      transportationModes: toStringArray(
        profile.vulnerability?.transportationModes,
      ) as HouseholdProfile["vulnerability"]["transportationModes"],
      homeDevices: toStringArray(
        profile.vulnerability?.homeDevices,
      ) as HouseholdProfile["vulnerability"]["homeDevices"],
      homeDeviceOther: profile.vulnerability?.homeDeviceOther ?? undefined,
      finalObservation: profile.vulnerability?.finalObservation ?? "",
    },
    consent: buildDefaultConsent(profile, basicHousehold, assignedEncoderName),
    review: mapReview(profile.review),
    rawSnapshot:
      profile.rawSnapshot &&
      typeof profile.rawSnapshot === "object" &&
      !Array.isArray(profile.rawSnapshot)
        ? (profile.rawSnapshot as Record<string, unknown>)
        : {},
  };
}

function mapHouseholdRecord(
  household: HouseholdListRow | HouseholdDetailRow,
  requestedVersion?: number,
): HouseholdRecord | null {
  const selectedProfile =
    requestedVersion === undefined
      ? household.profiles[0]
      : household.profiles.find((profile) => profile.version === requestedVersion) ??
        household.profiles[0];

  if (!selectedProfile) {
    return null;
  }

  const assignedEncoderName = household.assignedEncoder?.name ?? "Unassigned";

  return {
    id: household.externalId,
    barangay: household.barangay,
    purok: household.purok,
    organizationId: household.organizationId,
    organizationName: household.organization.name,
    assignedEncoderId: household.assignedEncoderId ?? "",
    assignedEncoderName,
    createdAt: formatDate(household.createdAt) ?? "",
    updatedAt: formatDate(household.updatedAt) ?? "",
    lastContactAt: formatDate(household.lastContactAt ?? household.updatedAt) ?? "",
    profile: mapProfile(selectedProfile, assignedEncoderName),
    profileHistory: household.profiles.map((profile) => ({
      id: profile.id,
      version: profile.version,
      status: toProfileStatus(profile.status),
      collectedAt: formatDate(profile.collectedAt) ?? "",
      submittedAt: formatDate(profile.submittedAt),
      review: mapReview(profile.review),
    })),
    assistanceRecords: household.assistanceRecords.map((record) => ({
      id: record.id,
      type: toAssistanceType(record.type),
      description: record.description,
      grantedAt: formatDate(record.grantedAt) ?? "",
      source: record.source,
    })),
    referrals: household.referrals.map((referral) => ({
      id: referral.id,
      title: referral.title,
      owner: referral.owner?.name ?? "Unassigned",
      status: referral.status,
      dueDate: formatDate(referral.dueDate) ?? "",
      note: referral.note,
    })),
    followUps: household.followUps.map((followUp) => ({
      id: followUp.id,
      scheduledAt: formatDate(followUp.scheduledAt) ?? "",
      status: followUp.status,
      owner: followUp.owner?.name ?? "Unassigned",
      note: followUp.note,
    })),
  };
}

async function getHouseholdRows() {
  return prisma.household.findMany({
    include: householdListInclude,
    orderBy: {
      externalId: "asc",
    },
  });
}

function buildHouseholdRecordForScoring(params: {
  householdId: string;
  barangay: string;
  purok: string;
  organizationId: string;
  organizationName: string;
  assignedEncoderId: string;
  assignedEncoderName: string;
  collectedAt: string;
  status: PrismaProfileStatus;
  submission: IntakeSubmission;
}) {
  const { submission } = params;

  return {
    id: params.householdId,
    barangay: params.barangay,
    purok: params.purok,
    organizationId: params.organizationId,
    organizationName: params.organizationName,
    assignedEncoderId: params.assignedEncoderId,
    assignedEncoderName: params.assignedEncoderName,
    createdAt: params.collectedAt,
    updatedAt: params.collectedAt,
    lastContactAt: params.collectedAt,
    profile: {
      id: "preview-profile",
      version: 1,
      status: params.status,
      collectedAt: params.collectedAt,
      submittedAt: params.status === "DRAFT" ? undefined : params.collectedAt,
      basicHousehold: submission.basicHousehold,
      members: submission.members,
      housingSanitation: submission.housingSanitation,
      healthNutrition: submission.healthNutrition,
      educationLivelihood: submission.educationLivelihood,
      socialParticipation: submission.socialParticipation,
      vulnerability: submission.vulnerability,
      consent: submission.consent,
      review: undefined,
      rawSnapshot: {},
    },
    profileHistory: [],
    assistanceRecords: [],
    referrals: [],
    followUps: [],
  } satisfies HouseholdRecord;
}

function buildVulnerabilityFlagRows(household: HouseholdRecord) {
  const risk = scoreHousehold(household);
  const flags = [
    {
      category: "HEALTH_ACCESS",
      score: risk.domainScores.healthAccess,
      critical: risk.domainScores.healthAccess >= 70,
      note: null,
    },
    {
      category: "NUTRITION",
      score: risk.domainScores.nutrition,
      critical: risk.domainScores.nutrition >= 70,
      note: null,
    },
    {
      category: "EDUCATION",
      score: risk.domainScores.education,
      critical: risk.domainScores.education >= 70,
      note: null,
    },
    {
      category: "LIVELIHOOD",
      score: risk.domainScores.livelihood,
      critical: risk.domainScores.livelihood >= 70,
      note: null,
    },
    {
      category: "HOUSING_ENVIRONMENT",
      score: risk.domainScores.housingEnvironment,
      critical: risk.domainScores.housingEnvironment >= 70,
      note: null,
    },
    {
      category: "DEPENDENCY",
      score: risk.domainScores.dependency,
      critical: risk.domainScores.dependency >= 70,
      note: null,
    },
    ...risk.criticalFlags.map((flag) => ({
      category: "CRITICAL_FLAG",
      score: 100,
      critical: true,
      note: flag,
    })),
  ];

  return { risk, flags };
}

function resolveSubmittedStatus(
  submission: IntakeSubmission,
  shell: {
    householdId: string;
    barangay: string;
    purok: string;
    organizationId: string;
    organizationName: string;
    assignedEncoderId: string;
    assignedEncoderName: string;
  },
  collectedAt: string,
) {
  if (submission.status === "DRAFT") {
    return "DRAFT" satisfies PrismaProfileStatus;
  }

  const provisional = buildHouseholdRecordForScoring({
    ...shell,
    collectedAt,
    status: "SUBMITTED",
    submission,
  });
  const { risk } = buildVulnerabilityFlagRows(provisional);

  return risk.band === "HIGH" ? "UNDER_REVIEW" : "SUBMITTED";
}

function buildRawSnapshot(
  source: string,
  submission: IntakeSubmission,
  collectedAt: string,
  metadata: Record<string, unknown> = {},
) {
  return {
    source: "Family Profiling Form",
    capturedVia: source,
    capturedAt: collectedAt,
    submission,
    ...metadata,
  };
}

function buildSubmissionFromProfile(profile: ProfileRow): IntakeSubmission {
  const mappedProfile = mapProfile(
    profile,
    profile.household.assignedEncoder?.name ?? "Unassigned",
  );

  return {
    status: mappedProfile.status === "DRAFT" ? "DRAFT" : "SUBMITTED",
    savedAt: "",
    basicHousehold: mappedProfile.basicHousehold,
    members: mappedProfile.members.map((member) => ({
      ...member,
      id: crypto.randomUUID(),
    })),
    housingSanitation: mappedProfile.housingSanitation,
    healthNutrition: mappedProfile.healthNutrition,
    educationLivelihood: mappedProfile.educationLivelihood,
    socialParticipation: mappedProfile.socialParticipation,
    vulnerability: mappedProfile.vulnerability,
    consent: mappedProfile.consent,
  };
}

async function ensureRoleRows(tx: Prisma.TransactionClient, roles: UserRole[]) {
  await Promise.all(
    roles.map((role) =>
      tx.role.upsert({
        where: {
          name: role,
        },
        update: {
          description: DEMO_ROLE_COPY[role],
        },
        create: {
          name: role,
          description: DEMO_ROLE_COPY[role],
        },
      }),
    ),
  );
}

async function resolveAssignedEncoderId(
  preferredName: string | undefined,
  actor: AppUser,
) {
  if (!preferredName || !preferredName.trim()) {
    return actor.id;
  }

  const trimmed = preferredName.trim();
  const exactEmailMatch = await prisma.user.findFirst({
    where: {
      organizationId: actor.organizationId,
      email: trimmed,
    },
    select: {
      id: true,
    },
  });

  if (exactEmailMatch) {
    return exactEmailMatch.id;
  }

  const exactNameMatch = await prisma.user.findFirst({
    where: {
      organizationId: actor.organizationId,
      name: trimmed,
    },
    select: {
      id: true,
    },
  });

  return exactNameMatch?.id ?? actor.id;
}

async function replaceProfileChildren(
  tx: Prisma.TransactionClient,
  profileId: string,
  householdId: string,
  submission: IntakeSubmission,
  collectedAtDate: Date,
  reviewState?: PrismaReviewState,
) {
  const shellRecord = buildHouseholdRecordForScoring({
    householdId,
    barangay: "",
    purok: "",
    organizationId: "local-org",
    organizationName: "Local Development Org",
    assignedEncoderId: "system",
    assignedEncoderName: "System",
    collectedAt: formatDate(collectedAtDate) ?? "",
    status: reviewState ? "UNDER_REVIEW" : "SUBMITTED",
    submission,
  });
  const { flags } = buildVulnerabilityFlagRows(shellRecord);

  await tx.profileHousingSanitation.deleteMany({ where: { profileId } });
  await tx.profileHealthNutrition.deleteMany({ where: { profileId } });
  await tx.profileEducationLivelihood.deleteMany({ where: { profileId } });
  await tx.profileSocialParticipation.deleteMany({ where: { profileId } });
  await tx.profileVulnerability.deleteMany({ where: { profileId } });
  await tx.householdMember.deleteMany({ where: { profileId } });
  await tx.consentRecord.deleteMany({ where: { profileId } });
  await tx.profileVulnerabilityFlag.deleteMany({ where: { profileId } });
  await tx.profileReview.deleteMany({ where: { profileId } });

  await tx.profileHousingSanitation.create({
    data: {
      profileId,
      houseType: submission.housingSanitation.houseType,
      hasElectricity: submission.housingSanitation.hasElectricity,
      hasInternet: submission.housingSanitation.hasInternet,
      wasteDisposal: submission.housingSanitation.wasteDisposal,
      waterSource: submission.housingSanitation.waterSource,
      waterSourceOther: submission.housingSanitation.waterSourceOther,
      toiletFacility: submission.housingSanitation.toiletFacility,
      backgroundGardening: submission.housingSanitation.backgroundGardening,
      backgroundOther: submission.housingSanitation.backgroundOther,
      pets: submission.housingSanitation.pets,
      petOther: submission.housingSanitation.petOther,
      floodProne: submission.housingSanitation.floodProne,
      floodMonitoringChannel: submission.housingSanitation.floodMonitoringChannel,
      solarLampPostNearby: submission.housingSanitation.solarLampPostNearby,
      hasCctv: submission.housingSanitation.hasCctv,
    },
  });

  await tx.profileHealthNutrition.create({
    data: {
      profileId,
      mealsPerDay: submission.healthNutrition.mealsPerDay,
      signsOfMalnutrition: submission.healthNutrition.signsOfMalnutrition,
      weeklyFoodBudget: submission.healthNutrition.weeklyFoodBudget,
      foodsUsuallyBought: submission.healthNutrition.foodsUsuallyBought,
      childSnackFoods: submission.healthNutrition.childSnackFoods,
      foodStorage: submission.healthNutrition.foodStorage,
      foodStorageOther: submission.healthNutrition.foodStorageOther,
      facilityUsageMoments: submission.healthNutrition.facilityUsageMoments,
      facilityUsageOther: submission.healthNutrition.facilityUsageOther,
      firstConsultedContacts: submission.healthNutrition.firstConsultedContacts,
      firstConsultedOther: submission.healthNutrition.firstConsultedOther,
      unmetMedicalNeed: submission.healthNutrition.unmetMedicalNeed,
      unmetMedicalReasons: submission.healthNutrition.unmetMedicalReasons,
      unmetMedicalReasonOther: submission.healthNutrition.unmetMedicalReasonOther,
      accessToHealthcare: submission.healthNutrition.accessToHealthcare,
      hasHealthInsurance: submission.healthNutrition.hasHealthInsurance,
      illnessInHousehold: submission.healthNutrition.illnessInHousehold,
      illnessDetails: submission.healthNutrition.illnessDetails,
      pregnantPresent: submission.healthNutrition.pregnantPresent,
      pregnancyAge: submission.healthNutrition.pregnancyAge,
      prenatalSupervision: submission.healthNutrition.prenatalSupervision,
      prenatalSupervisor: submission.healthNutrition.prenatalSupervisor,
      recentBirth: submission.healthNutrition.recentBirth,
      deliveryAttendants: submission.healthNutrition.deliveryAttendants,
      deliveryAttendantOther: submission.healthNutrition.deliveryAttendantOther,
      deliveryLocation: submission.healthNutrition.deliveryLocation,
      babyVaccinationDetails: submission.healthNutrition.babyVaccinationDetails,
      sleepHours: submission.healthNutrition.sleepHours,
      sleepHoursOther: submission.healthNutrition.sleepHoursOther,
      sleepDisruptors: submission.healthNutrition.sleepDisruptors,
      sleepDisruptorOther: submission.healthNutrition.sleepDisruptorOther,
    },
  });

  await tx.profileEducationLivelihood.create({
    data: {
      profileId,
      schoolAgeChildrenEnrolled:
        submission.educationLivelihood.schoolAgeChildrenEnrolled,
      nonEnrollmentReasons: submission.educationLivelihood.nonEnrollmentReasons,
      nonEnrollmentReasonOther:
        submission.educationLivelihood.nonEnrollmentReasonOther,
      mainSourceOfIncome: submission.educationLivelihood.mainSourceOfIncome,
      incomeSufficient: submission.educationLivelihood.incomeSufficient,
      governmentAssistance: submission.educationLivelihood.governmentAssistance,
      governmentAssistanceOther:
        submission.educationLivelihood.governmentAssistanceOther,
    },
  });

  await tx.profileSocialParticipation.create({
    data: {
      profileId,
      inCommunityOrganization:
        submission.socialParticipation.inCommunityOrganization,
      organizationNames: submission.socialParticipation.communityOrganizationDetails
        ? [submission.socialParticipation.communityOrganizationDetails]
        : [],
    },
  });

  await tx.profileVulnerability.create({
    data: {
      profileId,
      seniorPresent: submission.vulnerability.seniorPresent,
      pwdPresent: submission.vulnerability.pwdPresent,
      pwdDetails: submission.vulnerability.pwdDetails,
      transportationModes: submission.vulnerability.transportationModes,
      homeDevices: submission.vulnerability.homeDevices,
      homeDeviceOther: submission.vulnerability.homeDeviceOther,
      finalObservation: submission.vulnerability.finalObservation.trim(),
    },
  });

  await tx.householdMember.createMany({
    data: submission.members.map((member) => ({
      householdId,
      profileId,
      fullName: member.fullName,
      sex: member.sex,
      age: member.age,
      relationshipToHead: member.relationshipToHead,
      civilStatus: member.civilStatus,
      educationalAttainment: member.educationalAttainment,
      occupation: member.occupation,
      monthlyIncome: member.monthlyIncome,
      createdAt: collectedAtDate,
      updatedAt: collectedAtDate,
    })),
  });

  await tx.consentRecord.create({
    data: {
      householdId,
      profileId,
      intervieweeName:
        submission.consent.intervieweeName ??
        submission.basicHousehold.headOfHousehold,
      intervieweeSignaturePresent: submission.consent.intervieweeSignaturePresent,
      interviewerName: submission.consent.interviewerName,
      interviewerSignaturePresent:
        submission.consent.interviewerSignaturePresent,
      designation: submission.consent.designation,
      affiliation: submission.consent.affiliation,
      privacyNoticeAccepted: submission.consent.privacyNoticeAccepted,
      certificationAccepted: submission.consent.certificationAccepted,
      dateAccomplished: collectedAtDate,
      createdAt: collectedAtDate,
    },
  });

  await tx.profileVulnerabilityFlag.createMany({
    data: flags.map((flag) => ({
      profileId,
      category: flag.category,
      score: flag.score,
      critical: flag.critical,
      note: flag.note,
    })),
  });

  if (reviewState) {
    await tx.profileReview.create({
      data: {
        profileId,
        state: reviewState,
      },
    });
  }
}

async function createProfileVersion(
  tx: Prisma.TransactionClient,
  params: {
    householdId: string;
    version: number;
    submission: IntakeSubmission;
    actor: AppUser;
    status: PrismaProfileStatus;
    source: string;
    metadata?: Record<string, unknown>;
  },
) {
  const collectedAtDate = parseFlexibleDate(params.submission.consent.dateAccomplished);
  const collectedAt = formatDate(collectedAtDate) ?? new Date().toISOString().slice(0, 10);
  const rawSnapshot = buildRawSnapshot(
    params.source,
    params.submission,
    collectedAt,
    params.metadata,
  );

  const profile = await tx.householdProfile.create({
    data: {
      householdId: params.householdId,
      version: params.version,
      status: params.status,
      collectedAt: collectedAtDate,
      submittedAt: params.status === "DRAFT" ? null : collectedAtDate,
      createdById: params.actor.id,
      basicHousehold: params.submission.basicHousehold as Prisma.InputJsonValue,
      memberCount: params.submission.members.length,
      rawSnapshot: rawSnapshot as Prisma.InputJsonValue,
      createdAt: collectedAtDate,
      updatedAt: collectedAtDate,
    },
  });

  await replaceProfileChildren(
    tx,
    profile.id,
    params.householdId,
    params.submission,
    collectedAtDate,
    params.status === "DRAFT" ? undefined : "PENDING",
  );

  await tx.auditLog.create({
    data: {
      actorId: params.actor.id,
      profileId: profile.id,
      action: "PROFILE_CREATED",
      entityType: "HouseholdProfile",
      entityId: profile.id,
      metadata: {
        householdId: params.householdId,
        status: params.status,
        source: params.source,
        version: params.version,
      } as Prisma.InputJsonValue,
      createdAt: collectedAtDate,
    },
  });

  return {
    profileId: profile.id,
    collectedAtDate,
  };
}

async function updateHouseholdShell(
  tx: Prisma.TransactionClient,
  params: {
    householdDbId: string;
    assignedEncoderId: string;
    barangay: string;
    purok: string;
    collectedAtDate: Date;
  },
) {
  await tx.household.update({
    where: {
      id: params.householdDbId,
    },
    data: {
      barangay: params.barangay,
      purok: params.purok,
      assignedEncoderId: params.assignedEncoderId,
      lastContactAt: params.collectedAtDate,
      updatedAt: params.collectedAtDate,
    },
  });
}

export const listHouseholdRecords = cache(async () => {
  const households = await getHouseholdRows();

  return households
    .map((household) => mapHouseholdRecord(household))
    .filter((household): household is HouseholdRecord => household !== null);
});

export async function getHouseholdRecord(id: string) {
  const household = await prisma.household.findUnique({
    where: {
      externalId: id,
    },
    include: householdListInclude,
  });

  return household ? mapHouseholdRecord(household) : undefined;
}

export async function getHouseholdDetail(id: string, version?: number) {
  const household = await prisma.household.findUnique({
    where: {
      externalId: id,
    },
    include: householdDetailInclude,
  });

  return household ? mapHouseholdRecord(household, version) : undefined;
}

export async function getEditableProfileDraft(profileId: string) {
  const profile = await prisma.householdProfile.findUnique({
    where: {
      id: profileId,
    },
    include: editableProfileInclude,
  });

  if (!profile || profile.status !== "DRAFT") {
    return null;
  }

  return {
    householdId: profile.household.externalId,
    profileId: profile.id,
    submission: buildSubmissionFromProfile(profile),
  };
}

export async function listPendingReviews() {
  const households = await listHouseholdRecords();

  return households
    .filter((item) => item.profile.review?.state === "PENDING")
    .map((item) => {
      const risk = scoreHousehold(item);
      const checks = [
        Boolean(item.profile.basicHousehold.headOfHousehold),
        Boolean(item.profile.basicHousehold.address),
        Boolean(item.profile.basicHousehold.contactNumber),
        item.profile.members.length > 0,
        item.profile.consent.privacyNoticeAccepted,
        item.profile.consent.certificationAccepted,
      ];
      const dataCompleteness = Math.round(
        (checks.filter(Boolean).length / checks.length) * 100,
      );

      return {
        householdId: item.id,
        profileId: item.profile.id,
        version: item.profile.version,
        headOfHousehold: item.profile.basicHousehold.headOfHousehold,
        barangay: item.barangay,
        purok: item.purok,
        assignedEncoderName: item.assignedEncoderName,
        status: item.profile.status,
        reviewState: item.profile.review?.state ?? "PENDING",
        collectedAt: item.profile.collectedAt,
        band: risk.band,
        dataCompleteness,
        returnReason: item.profile.review?.returnReason,
      } satisfies ReviewerQueueItem;
    })
    .sort((left, right) => left.householdId.localeCompare(right.householdId));
}

export async function reviewProfile(
  profileId: string,
  actor: AppUser,
  action: "APPROVE" | "RETURN",
  payload: {
    reviewNotes?: string;
    returnReason?: string;
  },
) {
  const profile = await prisma.householdProfile.findUnique({
    where: {
      id: profileId,
    },
    include: {
      household: true,
      review: true,
    },
  });

  if (!profile) {
    throw new Error("Profile not found.");
  }

  if (profile.status === "DRAFT") {
    throw new Error("Draft profiles cannot be reviewed.");
  }

  if (action === "RETURN" && !payload.returnReason?.trim()) {
    throw new Error("A return reason is required.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.profileReview.upsert({
      where: {
        profileId,
      },
      update: {
        state: action === "APPROVE" ? "APPROVED" : "RETURNED",
        reviewedById: actor.id,
        reviewedAt: new Date(),
        reviewNotes: payload.reviewNotes?.trim() || null,
        returnReason:
          action === "RETURN" ? payload.returnReason?.trim() || null : null,
      },
      create: {
        profileId,
        state: action === "APPROVE" ? "APPROVED" : "RETURNED",
        reviewedById: actor.id,
        reviewedAt: new Date(),
        reviewNotes: payload.reviewNotes?.trim() || null,
        returnReason:
          action === "RETURN" ? payload.returnReason?.trim() || null : null,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: actor.id,
        profileId,
        action: action === "APPROVE" ? "PROFILE_APPROVED" : "PROFILE_RETURNED",
        entityType: "HouseholdProfile",
        entityId: profileId,
        metadata: {
          householdId: profile.household.externalId,
          returnReason: payload.returnReason?.trim() || null,
          reviewNotes: payload.reviewNotes?.trim() || null,
        } as Prisma.InputJsonValue,
      },
    });
  });
}

export async function createCorrectionDraft(sourceProfileId: string, actor: AppUser) {
  const sourceProfile = await prisma.householdProfile.findUnique({
    where: {
      id: sourceProfileId,
    },
    include: editableProfileInclude,
  });

  if (!sourceProfile) {
    throw new Error("Profile not found.");
  }

  if (sourceProfile.review?.state !== "RETURNED") {
    throw new Error("Only returned profiles can create a correction draft.");
  }

  const latestVersion = await prisma.householdProfile.findFirst({
    where: {
      householdId: sourceProfile.householdId,
    },
    orderBy: {
      version: "desc",
    },
    select: {
      version: true,
    },
  });

  const submission = buildSubmissionFromProfile(sourceProfile);
  submission.status = "DRAFT";

  const assignedEncoderId = await resolveAssignedEncoderId(
    sourceProfile.household.assignedEncoder?.name,
    actor,
  );

  const created = await prisma.$transaction(async (tx) => {
    const collectedAtDate = new Date();

    await updateHouseholdShell(tx, {
      householdDbId: sourceProfile.householdId,
      assignedEncoderId,
      barangay: sourceProfile.household.barangay,
      purok: sourceProfile.household.purok,
      collectedAtDate,
    });

    return createProfileVersion(tx, {
      householdId: sourceProfile.householdId,
      version: (latestVersion?.version ?? 0) + 1,
      submission,
      actor,
      status: "DRAFT",
      source: "correction-draft",
      metadata: {
        sourceProfileId,
        action: "correction-draft",
      },
    });
  });

  return {
    householdId: sourceProfile.household.externalId,
    profileId: created.profileId,
  };
}

export async function submitDraftProfile(
  profileId: string,
  submission: IntakeSubmission,
  actor: AppUser,
) {
  const draftProfile = await prisma.householdProfile.findUnique({
    where: {
      id: profileId,
    },
    include: {
      household: {
        include: {
          organization: true,
          assignedEncoder: true,
        },
      },
    },
  });

  if (!draftProfile) {
    throw new Error("Draft profile not found.");
  }

  if (draftProfile.status !== "DRAFT") {
    throw new Error("Only draft profiles can be submitted.");
  }

  const assignedEncoderId = await resolveAssignedEncoderId(
    draftProfile.household.assignedEncoder?.name,
    actor,
  );
  const collectedAtDate = parseFlexibleDate(submission.consent.dateAccomplished);
  const collectedAt = formatDate(collectedAtDate) ?? new Date().toISOString().slice(0, 10);
  const status = resolveSubmittedStatus(
    submission,
    {
      householdId: draftProfile.household.externalId,
      barangay: draftProfile.household.barangay,
      purok: draftProfile.household.purok,
      organizationId: draftProfile.household.organizationId,
      organizationName: draftProfile.household.organization.name,
      assignedEncoderId,
      assignedEncoderName: draftProfile.household.assignedEncoder?.name ?? actor.name,
    },
    collectedAt,
  );

  await prisma.$transaction(async (tx) => {
    await updateHouseholdShell(tx, {
      householdDbId: draftProfile.householdId,
      assignedEncoderId,
      barangay: draftProfile.household.barangay,
      purok: draftProfile.household.purok,
      collectedAtDate,
    });

    await tx.householdProfile.update({
      where: {
        id: profileId,
      },
      data: {
        status,
        collectedAt: collectedAtDate,
        submittedAt: status === "DRAFT" ? null : collectedAtDate,
        createdById: actor.id,
        basicHousehold: submission.basicHousehold as Prisma.InputJsonValue,
        memberCount: submission.members.length,
        rawSnapshot: buildRawSnapshot("intake-edit", submission, collectedAt, {
          action: "submit-draft",
          householdId: draftProfile.household.externalId,
          sourceProfileId: profileId,
        }) as Prisma.InputJsonValue,
        updatedAt: collectedAtDate,
      },
    });

    await replaceProfileChildren(
      tx,
      profileId,
      draftProfile.householdId,
      submission,
      collectedAtDate,
      status === "DRAFT" ? undefined : "PENDING",
    );

    await tx.auditLog.create({
      data: {
        actorId: actor.id,
        profileId,
        action: "PROFILE_SUBMITTED",
        entityType: "HouseholdProfile",
        entityId: profileId,
        metadata: {
          householdId: draftProfile.household.externalId,
          status,
          version: draftProfile.version,
        } as Prisma.InputJsonValue,
        createdAt: collectedAtDate,
      },
    });
  });

  return {
    householdId: draftProfile.household.externalId,
    profileId,
    status,
  };
}

export async function createHouseholdFromIntake(
  submission: IntakeSubmission,
  actor: AppUser,
) {
  const externalIds = await prisma.household.findMany({
    select: {
      externalId: true,
    },
  });
  const nextSequence =
    externalIds.reduce((max, item) => {
      const match = /HH-(\d+)/i.exec(item.externalId);
      return Math.max(max, match ? Number(match[1]) : 0);
    }, 0) + 1;
  const householdId = `HH-${String(nextSequence).padStart(3, "0")}`;
  const collectedAtDate = parseFlexibleDate(submission.consent.dateAccomplished);
  const collectedAt = formatDate(collectedAtDate) ?? new Date().toISOString().slice(0, 10);
  const status = resolveSubmittedStatus(
    submission,
    {
      householdId,
      barangay: "Unassigned Barangay",
      purok: "Unassigned Purok",
      organizationId: actor.organizationId,
      organizationName: actor.organizationName,
      assignedEncoderId: actor.id,
      assignedEncoderName: actor.name,
    },
    collectedAt,
  );

  let createdProfileId = "";

  await prisma.$transaction(async (tx) => {
    await tx.household.create({
      data: {
        id: householdId,
        externalId: householdId,
        barangay: "Unassigned Barangay",
        purok: "Unassigned Purok",
        organizationId: actor.organizationId,
        assignedEncoderId: actor.id,
        lastContactAt: collectedAtDate,
        createdAt: collectedAtDate,
        updatedAt: collectedAtDate,
      },
    });

    const created = await createProfileVersion(tx, {
      householdId,
      version: 1,
      submission,
      actor,
      status,
      source: "intake-web-app",
      metadata: {
        householdId,
      },
    });
    createdProfileId = created.profileId;
  });

  return {
    householdId,
    profileId: createdProfileId,
    status,
  };
}

export async function importProfilesFromWorkbook(
  rows: ImportCommitRecord[],
  actor: AppUser,
  fileName: string,
) {
  const batch = await prisma.importBatch.create({
    data: {
      organizationId: actor.organizationId,
      createdById: actor.id,
      fileName,
      status: "STARTED",
      rowCount: rows.length,
      sourceType: "WORKBOOK",
    },
  });

  try {
    await prisma.$transaction(async (tx) => {
      for (const row of rows) {
        const existingHousehold = await tx.household.findUnique({
          where: {
            externalId: row.householdId,
          },
          include: {
            profiles: {
              orderBy: {
                version: "desc",
              },
              take: 1,
            },
          },
        });

        const assignedEncoderId = await resolveAssignedEncoderId(
          row.assignedEncoderName,
          actor,
        );
        const collectedAtDate = parseFlexibleDate(row.submission.consent.dateAccomplished);
        const collectedAt = formatDate(collectedAtDate) ?? new Date().toISOString().slice(0, 10);
        const status =
          row.desiredStatus === "DRAFT"
            ? "DRAFT"
            : row.desiredStatus === "UNDER_REVIEW"
              ? "UNDER_REVIEW"
              : resolveSubmittedStatus(
                  row.submission,
                  {
                    householdId: row.householdId,
                    barangay: row.barangay,
                    purok: row.purok,
                    organizationId: actor.organizationId,
                    organizationName: actor.organizationName,
                    assignedEncoderId,
                    assignedEncoderName: row.assignedEncoderName?.trim() || actor.name,
                  },
                  collectedAt,
                );

        let householdDbId = existingHousehold?.id ?? row.householdId;

        if (!existingHousehold) {
          await tx.household.create({
            data: {
              id: row.householdId,
              externalId: row.householdId,
              barangay: row.barangay,
              purok: row.purok,
              organizationId: actor.organizationId,
              assignedEncoderId,
              lastContactAt: collectedAtDate,
              createdAt: collectedAtDate,
              updatedAt: collectedAtDate,
            },
          });
        } else {
          householdDbId = existingHousehold.id;
          await updateHouseholdShell(tx, {
            householdDbId,
            assignedEncoderId,
            barangay: row.barangay,
            purok: row.purok,
            collectedAtDate,
          });
        }

        await createProfileVersion(tx, {
          householdId: householdDbId,
          version: (existingHousehold?.profiles[0]?.version ?? 0) + 1,
          submission: {
            ...row.submission,
            status: status === "DRAFT" ? "DRAFT" : "SUBMITTED",
            members: row.submission.members.map((member) => ({
              ...member,
              id: crypto.randomUUID(),
            })),
          },
          actor,
          status,
          source: "workbook-import",
          metadata: {
            householdId: row.householdId,
            importBatchId: batch.id,
            fileName,
          },
        });
      }

      await tx.importBatch.update({
        where: {
          id: batch.id,
        },
        data: {
          status: "IMPORTED",
          errorSummary: {
            importedCount: rows.length,
          } as Prisma.InputJsonValue,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          action: "IMPORT_COMMITTED",
          entityType: "ImportBatch",
          entityId: batch.id,
          metadata: {
            fileName,
            importedCount: rows.length,
          } as Prisma.InputJsonValue,
        },
      });
    });
  } catch (error) {
    await prisma.importBatch.update({
      where: {
        id: batch.id,
      },
      data: {
        status: "FAILED",
        errorSummary: {
          message: error instanceof Error ? error.message : "Import failed.",
        } as Prisma.InputJsonValue,
      },
    });

    throw error;
  }

  return batch.id;
}

export async function recordHouseholdExport(
  actor: AppUser,
  format: "csv" | "xlsx",
) {
  await prisma.auditLog.create({
    data: {
      actorId: actor.id,
      action: "HOUSEHOLD_EXPORT",
      entityType: "Export",
      entityId: `households-${format}`,
      metadata: {
        format,
        organizationId: actor.organizationId,
      } as Prisma.InputJsonValue,
    },
  });
}

export async function listImportBatches() {
  const batches = await prisma.importBatch.findMany({
    include: {
      createdBy: true,
      organization: true,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 20,
  });

  return batches.map(
    (batch) =>
      ({
        id: batch.id,
        fileName: batch.fileName,
        status: batch.status,
        rowCount: batch.rowCount,
        sourceType: batch.sourceType,
        createdAt: formatDate(batch.createdAt) ?? "",
        createdByName: batch.createdBy?.name ?? "System",
        organizationName: batch.organization?.name ?? "Unassigned",
        errorSummary:
          batch.errorSummary &&
          typeof batch.errorSummary === "object" &&
          !Array.isArray(batch.errorSummary)
            ? (batch.errorSummary as Record<string, unknown>)
            : undefined,
      }) satisfies ImportBatchRecord,
  );
}

export async function listAuditLogs() {
  const logs = await prisma.auditLog.findMany({
    include: {
      actor: true,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 50,
  });

  return logs.map(
    (log) =>
      ({
        id: log.id,
        action: log.action,
        entityType: log.entityType,
        entityId: log.entityId,
        createdAt: formatDate(log.createdAt) ?? "",
        actorName: log.actor?.name ?? "System",
        metadata:
          log.metadata &&
          typeof log.metadata === "object" &&
          !Array.isArray(log.metadata)
            ? (log.metadata as Record<string, unknown>)
            : undefined,
      }) satisfies AuditLogEntry,
  );
}

export async function listAdminUsers() {
  const users = await prisma.user.findMany({
    include: {
      organization: true,
      userRoles: {
        include: {
          role: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  return users.map(
    (user) =>
      ({
        id: user.id,
        name: user.name,
        email: user.email,
        organizationName: user.organization.name,
        roles: user.userRoles.map((assignment) => toUserRole(assignment.role.name)),
      }) satisfies AdminUserRecord,
  );
}

export async function updateUserRoles(
  userId: string,
  roles: UserRole[],
  actor: AppUser,
) {
  await prisma.$transaction(async (tx) => {
    await ensureRoleRows(tx, roles);

    const roleRows = await tx.role.findMany({
      where: {
        name: {
          in: roles,
        },
      },
      select: {
        id: true,
      },
    });

    await tx.userRoleAssignment.deleteMany({
      where: {
        userId,
      },
    });

    if (roleRows.length > 0) {
      await tx.userRoleAssignment.createMany({
        data: roleRows.map((role) => ({
          userId,
          roleId: role.id,
        })),
      });
    }

    await tx.auditLog.create({
      data: {
        actorId: actor.id,
        action: "USER_ROLES_UPDATED",
        entityType: "User",
        entityId: userId,
        metadata: {
          roles,
        } as Prisma.InputJsonValue,
      },
    });
  });
}

export const getSignInAccounts = cache(async (): Promise<DemoUser[]> => {
  const users = await prisma.user.findMany({
    include: {
      organization: true,
      userRoles: {
        include: {
          role: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  return users
    .map((user) => {
      const mappedUser = mapUser(user);

      return {
        id: mappedUser.id,
        name: mappedUser.name,
        email: mappedUser.email,
        password: user.passwordHash ?? "",
        role: mappedUser.role,
        organizationId: mappedUser.organizationId,
        organizationName: mappedUser.organizationName,
      };
    })
    .sort(
      (left, right) =>
        rolePriority.indexOf(left.role) - rolePriority.indexOf(right.role),
    );
});

export async function findUserForCredentials(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
    include: {
      organization: true,
      userRoles: {
        include: {
          role: true,
        },
      },
    },
  });

  if (!user || user.passwordHash !== password) {
    return null;
  }

  return mapUser(user);
}

export const getDefaultAppUser = cache(async (): Promise<AppUser> => {
  const programManager = await prisma.user.findFirst({
    where: {
      userRoles: {
        some: {
          role: {
            name: "PROGRAM_MANAGER",
          },
        },
      },
    },
    include: {
      organization: true,
      userRoles: {
        include: {
          role: true,
        },
      },
    },
  });

  if (programManager) {
    return mapUser(programManager);
  }

  const firstUser = await prisma.user.findFirst({
    include: {
      organization: true,
      userRoles: {
        include: {
          role: true,
        },
      },
    },
  });

  if (firstUser) {
    return mapUser(firstUser);
  }

  return {
    id: "local-admin",
    name: "Local Manager",
    email: "manager@local.test",
    role: "PROGRAM_MANAGER",
    organizationId: "local-org",
    organizationName: "Local Development Org",
  };
});

export const getRoleDescriptions = () => DEMO_ROLE_COPY;
