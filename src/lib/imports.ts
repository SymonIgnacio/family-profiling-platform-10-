import * as XLSX from "xlsx";

import {
  CONSULTED_CONTACT_OPTIONS,
  DELIVERY_ATTENDANT_OPTIONS,
  DELIVERY_LOCATION_OPTIONS,
  FACILITY_USAGE_OPTIONS,
  FLOOD_MONITORING_OPTIONS,
  FOOD_STORAGE_OPTIONS,
  GARDENING_OPTIONS,
  GOVERNMENT_ASSISTANCE_OPTIONS,
  HEAD_CIVIL_STATUSES,
  HOME_DEVICE_OPTIONS,
  HOUSE_TYPES,
  HOUSEHOLD_MASTER_HEADERS,
  PET_OPTIONS,
  PROFILE_STATUSES,
  SECTOR_TAGS,
  SLEEP_DISRUPTOR_OPTIONS,
  TOILET_FACILITIES,
  TRANSPORTATION_MODE_OPTIONS,
  UNMET_MEDICAL_REASON_OPTIONS,
  WASTE_DISPOSAL_OPTIONS,
  WATER_SOURCES,
} from "@/lib/domain";
import type { IntakeSubmission } from "@/lib/repository";
import { prisma } from "@/lib/prisma";
import type { ImportCommitRecord } from "@/lib/repository";
import { validateWorkbookShape } from "@/lib/validation";
import { workbookToJson } from "@/lib/workbook";

type WorkbookRow = Record<string, unknown>;

export type ImportPreviewIssue = {
  sheet: string;
  row?: number;
  message: string;
  level: "error" | "warning";
};

export type ImportPreview = {
  valid: boolean;
  canCommit: boolean;
  sourceType: "csv" | "xlsx";
  summary: {
    households: number;
    members: number;
    profiles: number;
    newHouseholds: number;
    existingHouseholds: number;
  };
  errors: ImportPreviewIssue[];
  warnings: ImportPreviewIssue[];
};

type ParsedWorkbook = {
  preview: ImportPreview;
  commitRows: ImportCommitRecord[];
};

function asString(value: unknown) {
  return String(value ?? "").trim();
}

function parseStringList(value: unknown) {
  const raw = asString(value);
  return raw ? raw.split("|").map((entry) => entry.trim()).filter(Boolean) : [];
}

function parseBoolean(
  value: unknown,
  issues: ImportPreviewIssue[],
  sheet: string,
  row: number,
  label: string,
) {
  if (typeof value === "boolean") {
    return value;
  }

  const normalized = asString(value).toLowerCase();
  if (["true", "yes", "1", "y"].includes(normalized)) {
    return true;
  }

  if (["false", "no", "0", "n", ""].includes(normalized)) {
    return false;
  }

  issues.push({
    sheet,
    row,
    message: `${label} must be a boolean-compatible value.`,
    level: "error",
  });
  return false;
}

function parseNumber(
  value: unknown,
  issues: ImportPreviewIssue[],
  sheet: string,
  row: number,
  label: string,
) {
  const numeric = Number(value);
  if (Number.isFinite(numeric)) {
    return numeric;
  }

  issues.push({
    sheet,
    row,
    message: `${label} must be numeric.`,
    level: "error",
  });
  return 0;
}

function ensureEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  issues: ImportPreviewIssue[],
  sheet: string,
  row: number,
  label: string,
  fallback: T,
) {
  const normalized = asString(value) as T;
  if (allowed.includes(normalized)) {
    return normalized;
  }

  issues.push({
    sheet,
    row,
    message: `${label} must be one of: ${allowed.join(", ")}.`,
    level: "error",
  });
  return fallback;
}

function validateCsvHeaders(rows: WorkbookRow[]) {
  const sample = rows[0] ?? {};
  const missing = HOUSEHOLD_MASTER_HEADERS.filter((header) => !(header in sample));

  return missing.map(
    (header) =>
      ({
        sheet: "Households",
        message: `Missing required column '${header}'.`,
        level: "error",
      }) satisfies ImportPreviewIssue,
  );
}

function parseWorkbookRows(
  workbook: Record<string, WorkbookRow[]>,
  actorOrganizationName: string,
  existingHouseholds: Set<string>,
) {
  const errors: ImportPreviewIssue[] = [];
  const warnings: ImportPreviewIssue[] = [];
  const commitRows: ImportCommitRecord[] = [];

  const householdRows = workbook.Households ?? [];
  const memberRows = workbook.Members ?? [];
  const profileRows = workbook.Profiles ?? [];

  const householdMap = new Map<string, { row: WorkbookRow; rowNumber: number }>();
  const memberMap = new Map<string, { row: WorkbookRow; rowNumber: number }[]>();
  const profileMap = new Map<string, { row: WorkbookRow; rowNumber: number }>();

  householdRows.forEach((row, index) => {
    const householdId = asString(row.household_id);
    const rowNumber = index + 2;
    if (!householdId) {
      return;
    }

    if (householdMap.has(householdId)) {
      errors.push({
        sheet: "Households",
        row: rowNumber,
        message: `Duplicate household_id '${householdId}' in Households sheet.`,
        level: "error",
      });
      return;
    }

    householdMap.set(householdId, { row, rowNumber });
  });

  memberRows.forEach((row, index) => {
    const householdId = asString(row.household_id);
    if (!householdId) {
      return;
    }

    const bucket = memberMap.get(householdId) ?? [];
    bucket.push({ row, rowNumber: index + 2 });
    memberMap.set(householdId, bucket);
  });

  profileRows.forEach((row, index) => {
    const householdId = asString(row.household_id);
    const rowNumber = index + 2;
    if (!householdId) {
      return;
    }

    if (profileMap.has(householdId)) {
      errors.push({
        sheet: "Profiles",
        row: rowNumber,
        message: `Only one profile row is supported per household_id '${householdId}'.`,
        level: "error",
      });
      return;
    }

    profileMap.set(householdId, { row, rowNumber });
  });

  for (const [householdId, householdEntry] of householdMap.entries()) {
    const memberEntries = memberMap.get(householdId) ?? [];
    const profileEntry = profileMap.get(householdId);

    if (!profileEntry) {
      errors.push({
        sheet: "Profiles",
        message: `Missing profile row for household_id '${householdId}'.`,
        level: "error",
      });
      continue;
    }

    if (memberEntries.length === 0) {
      errors.push({
        sheet: "Members",
        message: `Missing member rows for household_id '${householdId}'.`,
        level: "error",
      });
      continue;
    }

    const householdRow = householdEntry.row;
    const profileRow = profileEntry.row;
    const householdRowNumber = householdEntry.rowNumber;
    const profileRowNumber = profileEntry.rowNumber;

    const organizationName = asString(householdRow.organization_name);
    if (organizationName && organizationName !== actorOrganizationName) {
      warnings.push({
        sheet: "Households",
        row: householdRowNumber,
        message: `organization_name '${organizationName}' will be ignored in favor of the signed-in organization '${actorOrganizationName}'.`,
        level: "warning",
      });
    }

    const desiredStatus = ensureEnum(
      householdRow.profile_status || "SUBMITTED",
      PROFILE_STATUSES,
      errors,
      "Households",
      householdRowNumber,
      "profile_status",
      "SUBMITTED",
    );

    const submission: IntakeSubmission = {
      status: desiredStatus === "DRAFT" ? "DRAFT" : "SUBMITTED",
      savedAt: "",
      basicHousehold: {
        headOfHousehold: asString(householdRow.head_of_household),
        address: asString(householdRow.address),
        civilStatus: ensureEnum(
          householdRow.head_civil_status || "UNKNOWN",
          HEAD_CIVIL_STATUSES,
          errors,
          "Households",
          householdRowNumber,
          "head_civil_status",
          "UNKNOWN",
        ),
        civilStatusOther: asString(householdRow.head_civil_status_other) || undefined,
        sex: ensureEnum(
          householdRow.head_sex || "UNSPECIFIED",
          ["MALE", "FEMALE", "UNSPECIFIED"] as const,
          errors,
          "Households",
          householdRowNumber,
          "head_sex",
          "UNSPECIFIED",
        ),
        contactNumber: asString(householdRow.contact_number),
        educationalBackground: asString(householdRow.educational_background),
        lastGradeCompleted: asString(householdRow.last_grade_completed),
        sectorTags: parseStringList(householdRow.sector_tags).map((entry) =>
          ensureEnum(
            entry,
            SECTOR_TAGS,
            errors,
            "Households",
            householdRowNumber,
            "sector_tags",
            "OTHER",
          ),
        ),
        sectorOther: asString(householdRow.sector_other) || undefined,
      },
      members: memberEntries.map(({ row, rowNumber }) => ({
        id: crypto.randomUUID(),
        fullName: asString(row.full_name),
        sex: ensureEnum(
          row.sex || "UNSPECIFIED",
          ["MALE", "FEMALE", "UNSPECIFIED"] as const,
          errors,
          "Members",
          rowNumber,
          "sex",
          "UNSPECIFIED",
        ),
        age: parseNumber(row.age, errors, "Members", rowNumber, "age"),
        relationshipToHead: asString(row.relationship_to_head),
        civilStatus: asString(row.civil_status),
        educationalAttainment: asString(row.educational_attainment),
        occupation: asString(row.occupation),
        monthlyIncome: parseNumber(
          row.monthly_income,
          errors,
          "Members",
          rowNumber,
          "monthly_income",
        ),
      })),
      housingSanitation: {
        houseType: ensureEnum(
          profileRow.house_type || "OWNED",
          HOUSE_TYPES,
          errors,
          "Profiles",
          profileRowNumber,
          "house_type",
          "OWNED",
        ),
        hasElectricity: parseBoolean(
          profileRow.has_electricity,
          errors,
          "Profiles",
          profileRowNumber,
          "has_electricity",
        ),
        hasInternet: parseBoolean(
          profileRow.has_internet,
          errors,
          "Profiles",
          profileRowNumber,
          "has_internet",
        ),
        wasteDisposal: ensureEnum(
          profileRow.waste_disposal || "MUNICIPAL_SERVICE",
          WASTE_DISPOSAL_OPTIONS,
          errors,
          "Profiles",
          profileRowNumber,
          "waste_disposal",
          "MUNICIPAL_SERVICE",
        ),
        waterSource: ensureEnum(
          profileRow.water_source || "PIPED",
          WATER_SOURCES,
          errors,
          "Profiles",
          profileRowNumber,
          "water_source",
          "PIPED",
        ),
        waterSourceOther: asString(profileRow.water_source_other) || undefined,
        toiletFacility: ensureEnum(
          profileRow.toilet_facility || "OWNED",
          TOILET_FACILITIES,
          errors,
          "Profiles",
          profileRowNumber,
          "toilet_facility",
          "OWNED",
        ),
        backgroundGardening: parseStringList(profileRow.background_gardening).map((entry) =>
          ensureEnum(entry, GARDENING_OPTIONS, errors, "Profiles", profileRowNumber, "background_gardening", "OTHER"),
        ),
        backgroundOther: asString(profileRow.background_other) || undefined,
        pets: parseStringList(profileRow.pets).map((entry) =>
          ensureEnum(entry, PET_OPTIONS, errors, "Profiles", profileRowNumber, "pets", "OTHER"),
        ),
        petOther: asString(profileRow.pet_other) || undefined,
        floodProne: parseBoolean(profileRow.flood_prone, errors, "Profiles", profileRowNumber, "flood_prone"),
        floodMonitoringChannel: ensureEnum(
          profileRow.flood_monitoring_channel || "NONE",
          FLOOD_MONITORING_OPTIONS,
          errors,
          "Profiles",
          profileRowNumber,
          "flood_monitoring_channel",
          "NONE",
        ),
        solarLampPostNearby: parseBoolean(profileRow.solar_lamp_post_nearby, errors, "Profiles", profileRowNumber, "solar_lamp_post_nearby"),
        hasCctv: parseBoolean(profileRow.has_cctv, errors, "Profiles", profileRowNumber, "has_cctv"),
      },
      healthNutrition: {
        mealsPerDay: parseNumber(profileRow.meals_per_day, errors, "Profiles", profileRowNumber, "meals_per_day"),
        signsOfMalnutrition: parseBoolean(profileRow.signs_of_malnutrition, errors, "Profiles", profileRowNumber, "signs_of_malnutrition"),
        weeklyFoodBudget: parseNumber(profileRow.weekly_food_budget, errors, "Profiles", profileRowNumber, "weekly_food_budget"),
        foodsUsuallyBought: asString(profileRow.foods_usually_bought),
        childSnackFoods: asString(profileRow.child_snack_foods),
        foodStorage: parseStringList(profileRow.food_storage).map((entry) =>
          ensureEnum(entry, FOOD_STORAGE_OPTIONS, errors, "Profiles", profileRowNumber, "food_storage", "OTHER"),
        ),
        foodStorageOther: asString(profileRow.food_storage_other) || undefined,
        facilityUsageMoments: parseStringList(profileRow.facility_usage_moments).map((entry) =>
          ensureEnum(entry, FACILITY_USAGE_OPTIONS, errors, "Profiles", profileRowNumber, "facility_usage_moments", "OTHER"),
        ),
        facilityUsageOther: asString(profileRow.facility_usage_other) || undefined,
        firstConsultedContacts: parseStringList(profileRow.first_consulted_contacts).map((entry) =>
          ensureEnum(entry, CONSULTED_CONTACT_OPTIONS, errors, "Profiles", profileRowNumber, "first_consulted_contacts", "OTHER"),
        ),
        firstConsultedOther: asString(profileRow.first_consulted_other) || undefined,
        unmetMedicalNeed: parseBoolean(profileRow.unmet_medical_need, errors, "Profiles", profileRowNumber, "unmet_medical_need"),
        unmetMedicalReasons: parseStringList(profileRow.unmet_medical_reasons).map((entry) =>
          ensureEnum(entry, UNMET_MEDICAL_REASON_OPTIONS, errors, "Profiles", profileRowNumber, "unmet_medical_reasons", "OTHER"),
        ),
        unmetMedicalReasonOther: asString(profileRow.unmet_medical_reason_other) || undefined,
        accessToHealthcare: parseBoolean(profileRow.access_to_healthcare, errors, "Profiles", profileRowNumber, "access_to_healthcare"),
        hasHealthInsurance: parseBoolean(profileRow.has_health_insurance, errors, "Profiles", profileRowNumber, "has_health_insurance"),
        illnessInHousehold: parseBoolean(profileRow.illness_in_household, errors, "Profiles", profileRowNumber, "illness_in_household"),
        illnessDetails: asString(profileRow.illness_details) || undefined,
        pregnantPresent: parseBoolean(profileRow.pregnant_present, errors, "Profiles", profileRowNumber, "pregnant_present"),
        pregnancyAge: asString(profileRow.pregnancy_age) || undefined,
        prenatalSupervision: parseBoolean(profileRow.prenatal_supervision, errors, "Profiles", profileRowNumber, "prenatal_supervision"),
        prenatalSupervisor: asString(profileRow.prenatal_supervisor) || undefined,
        recentBirth: parseBoolean(profileRow.recent_birth, errors, "Profiles", profileRowNumber, "recent_birth"),
        deliveryAttendants: parseStringList(profileRow.delivery_attendants).map((entry) =>
          ensureEnum(entry, DELIVERY_ATTENDANT_OPTIONS, errors, "Profiles", profileRowNumber, "delivery_attendants", "OTHER"),
        ),
        deliveryAttendantOther: asString(profileRow.delivery_attendant_other) || undefined,
        deliveryLocation: asString(profileRow.delivery_location)
          ? ensureEnum(profileRow.delivery_location, DELIVERY_LOCATION_OPTIONS, errors, "Profiles", profileRowNumber, "delivery_location", "AT_HOME")
          : undefined,
        babyVaccinationDetails: asString(profileRow.baby_vaccination_details) || undefined,
        sleepHours: parseNumber(profileRow.sleep_hours, errors, "Profiles", profileRowNumber, "sleep_hours"),
        sleepHoursOther: asString(profileRow.sleep_hours_other) || undefined,
        sleepDisruptors: parseStringList(profileRow.sleep_disruptors).map((entry) =>
          ensureEnum(entry, SLEEP_DISRUPTOR_OPTIONS, errors, "Profiles", profileRowNumber, "sleep_disruptors", "OTHER"),
        ),
        sleepDisruptorOther: asString(profileRow.sleep_disruptor_other) || undefined,
      },
      educationLivelihood: {
        schoolAgeChildrenEnrolled: parseBoolean(profileRow.school_age_children_enrolled, errors, "Profiles", profileRowNumber, "school_age_children_enrolled"),
        nonEnrollmentReasons: parseStringList(profileRow.non_enrollment_reasons).map((entry) =>
          ensureEnum(entry, UNMET_MEDICAL_REASON_OPTIONS, errors, "Profiles", profileRowNumber, "non_enrollment_reasons", "OTHER"),
        ),
        nonEnrollmentReasonOther: asString(profileRow.non_enrollment_reason_other) || undefined,
        mainSourceOfIncome: asString(profileRow.main_source_of_income),
        incomeSufficient: parseBoolean(profileRow.income_sufficient, errors, "Profiles", profileRowNumber, "income_sufficient"),
        governmentAssistance: parseStringList(profileRow.government_assistance).map((entry) =>
          ensureEnum(entry, GOVERNMENT_ASSISTANCE_OPTIONS, errors, "Profiles", profileRowNumber, "government_assistance", "OTHER"),
        ),
        governmentAssistanceOther: asString(profileRow.government_assistance_other) || undefined,
      },
      socialParticipation: {
        inCommunityOrganization: parseBoolean(profileRow.in_community_organization, errors, "Profiles", profileRowNumber, "in_community_organization"),
        communityOrganizationDetails: asString(profileRow.community_organization_details) || undefined,
      },
      vulnerability: {
        seniorPresent: parseBoolean(profileRow.senior_present, errors, "Profiles", profileRowNumber, "senior_present"),
        pwdPresent: parseBoolean(profileRow.pwd_present, errors, "Profiles", profileRowNumber, "pwd_present"),
        pwdDetails: asString(profileRow.pwd_details) || undefined,
        transportationModes: parseStringList(profileRow.transportation_modes).map((entry) =>
          ensureEnum(entry, TRANSPORTATION_MODE_OPTIONS, errors, "Profiles", profileRowNumber, "transportation_modes", "WALKING"),
        ),
        homeDevices: parseStringList(profileRow.home_devices).map((entry) =>
          ensureEnum(entry, HOME_DEVICE_OPTIONS, errors, "Profiles", profileRowNumber, "home_devices", "OTHER"),
        ),
        homeDeviceOther: asString(profileRow.home_device_other) || undefined,
        finalObservation: asString(profileRow.final_observation),
      },
      consent: {
        intervieweeName: asString(profileRow.interviewee_name) || undefined,
        intervieweeSignaturePresent: parseBoolean(profileRow.interviewee_signature_present, errors, "Profiles", profileRowNumber, "interviewee_signature_present"),
        interviewerName: asString(profileRow.interviewer_name),
        interviewerSignaturePresent: parseBoolean(profileRow.interviewer_signature_present, errors, "Profiles", profileRowNumber, "interviewer_signature_present"),
        designation: asString(profileRow.designation),
        affiliation: asString(profileRow.affiliation) || undefined,
        dateAccomplished: asString(profileRow.date_accomplished),
        privacyNoticeAccepted: parseBoolean(profileRow.privacy_notice_accepted, errors, "Profiles", profileRowNumber, "privacy_notice_accepted"),
        certificationAccepted: parseBoolean(profileRow.certification_accepted, errors, "Profiles", profileRowNumber, "certification_accepted"),
      },
    };

    if (!submission.basicHousehold.headOfHousehold || !submission.basicHousehold.address) {
      errors.push({
        sheet: "Households",
        row: householdRowNumber,
        message: "head_of_household and address are required.",
        level: "error",
      });
    }

    if (!submission.healthNutrition.foodsUsuallyBought || !submission.educationLivelihood.mainSourceOfIncome) {
      errors.push({
        sheet: "Profiles",
        row: profileRowNumber,
        message: "foods_usually_bought and main_source_of_income are required.",
        level: "error",
      });
    }

    commitRows.push({
      householdId,
      barangay: asString(householdRow.barangay),
      purok: asString(householdRow.purok),
      assignedEncoderName: asString(householdRow.assigned_encoder) || undefined,
      desiredStatus,
      submission,
    });

    if (existingHouseholds.has(householdId)) {
      warnings.push({
        sheet: "Households",
        row: householdRowNumber,
        message: `household_id '${householdId}' already exists and will create a new profile version.`,
        level: "warning",
      });
    }
  }

  return {
    errors,
    warnings,
    commitRows,
  };
}

async function parseImportBuffer(buffer: ArrayBuffer, fileName: string, actorOrganizationName: string) {
  if (fileName.toLowerCase().endsWith(".csv")) {
    const workbook = XLSX.read(buffer, { type: "array" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<WorkbookRow>(sheet, { defval: "" });
    const errors = validateCsvHeaders(rows);

    return {
      preview: {
        valid: errors.length === 0,
        canCommit: false,
        sourceType: "csv",
        summary: {
          households: rows.length,
          members: 0,
          profiles: 0,
          newHouseholds: 0,
          existingHouseholds: 0,
        },
        errors,
        warnings: [
          {
            sheet: "Households",
            message: "CSV files can be validated, but commit requires the 3-sheet XLSX workbook.",
            level: "warning",
          },
        ],
      },
      commitRows: [],
    } satisfies ParsedWorkbook;
  }

  const workbook = workbookToJson(buffer);
  const shape = validateWorkbookShape(workbook);
  const errors = shape.errors.map(
    (issue) =>
      ({
        ...issue,
        level: "error",
      }) satisfies ImportPreviewIssue,
  );

  if (!shape.valid) {
    return {
      preview: {
        valid: false,
        canCommit: false,
        sourceType: "xlsx",
        summary: {
          households: workbook.Households?.length ?? 0,
          members: workbook.Members?.length ?? 0,
          profiles: workbook.Profiles?.length ?? 0,
          newHouseholds: 0,
          existingHouseholds: 0,
        },
        errors,
        warnings: [],
      },
      commitRows: [],
    } satisfies ParsedWorkbook;
  }

  const householdIds = (workbook.Households ?? [])
    .map((row) => asString(row.household_id))
    .filter(Boolean);
  const existingSet = new Set(
    (
      await prisma.household.findMany({
        where: {
          externalId: {
            in: householdIds,
          },
        },
        select: {
          externalId: true,
        },
      })
    ).map((entry) => entry.externalId),
  );

  const parsed = parseWorkbookRows(workbook, actorOrganizationName, existingSet);

  return {
    preview: {
      valid: parsed.errors.length === 0,
      canCommit: parsed.errors.length === 0,
      sourceType: "xlsx",
      summary: {
        households: workbook.Households?.length ?? 0,
        members: workbook.Members?.length ?? 0,
        profiles: workbook.Profiles?.length ?? 0,
        newHouseholds: parsed.commitRows.filter((row) => !existingSet.has(row.householdId)).length,
        existingHouseholds: parsed.commitRows.filter((row) => existingSet.has(row.householdId)).length,
      },
      errors: parsed.errors,
      warnings: parsed.warnings,
    },
    commitRows: parsed.errors.length === 0 ? parsed.commitRows : [],
  } satisfies ParsedWorkbook;
}

export async function previewImportBuffer(
  buffer: ArrayBuffer,
  fileName: string,
  actorOrganizationName: string,
) {
  const parsed = await parseImportBuffer(buffer, fileName, actorOrganizationName);
  return parsed.preview;
}

export async function buildImportCommitRecordsFromBuffer(
  buffer: ArrayBuffer,
  fileName: string,
  actorOrganizationName: string,
) {
  const parsed = await parseImportBuffer(buffer, fileName, actorOrganizationName);
  return parsed;
}
