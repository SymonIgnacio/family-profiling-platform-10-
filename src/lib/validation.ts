import { z } from "zod";

import {
  CONSULTED_CONTACT_OPTIONS,
  DELIVERY_ATTENDANT_OPTIONS,
  DELIVERY_LOCATION_OPTIONS,
  FLOOD_MONITORING_OPTIONS,
  FOOD_STORAGE_OPTIONS,
  GARDENING_OPTIONS,
  GOVERNMENT_ASSISTANCE_OPTIONS,
  HEAD_CIVIL_STATUSES,
  HOME_DEVICE_OPTIONS,
  HOUSE_TYPES,
  HOUSEHOLD_MASTER_HEADERS,
  HOUSEHOLD_MEMBERS_HEADERS,
  PET_OPTIONS,
  PROFILE_RESPONSES_HEADERS,
  SECTOR_TAGS,
  SLEEP_DISRUPTOR_OPTIONS,
  TOILET_FACILITIES,
  TRANSPORTATION_MODE_OPTIONS,
  WASTE_DISPOSAL_OPTIONS,
  WATER_SOURCES,
  FACILITY_USAGE_OPTIONS,
  UNMET_MEDICAL_REASON_OPTIONS,
  type HouseType,
} from "@/lib/domain";

const houseTypeSchema = z.custom<HouseType>((value) =>
  typeof value === "string" && HOUSE_TYPES.includes(value as HouseType),
);

const sexSchema = z.enum(["MALE", "FEMALE", "UNSPECIFIED"]);
const headCivilStatusSchema = z.enum(HEAD_CIVIL_STATUSES);
const sectorTagSchema = z.enum(SECTOR_TAGS);
const toiletFacilitySchema = z.enum(TOILET_FACILITIES);
const wasteDisposalSchema = z.enum(WASTE_DISPOSAL_OPTIONS);
const waterSourceSchema = z.enum(WATER_SOURCES);
const gardeningSchema = z.enum(GARDENING_OPTIONS);
const petSchema = z.enum(PET_OPTIONS);
const floodMonitoringSchema = z.enum(FLOOD_MONITORING_OPTIONS);
const foodStorageSchema = z.enum(FOOD_STORAGE_OPTIONS);
const facilityUsageSchema = z.enum(FACILITY_USAGE_OPTIONS);
const consultedContactSchema = z.enum(CONSULTED_CONTACT_OPTIONS);
const unmetMedicalReasonSchema = z.enum(UNMET_MEDICAL_REASON_OPTIONS);
const deliveryAttendantSchema = z.enum(DELIVERY_ATTENDANT_OPTIONS);
const deliveryLocationSchema = z.enum(DELIVERY_LOCATION_OPTIONS);
const sleepDisruptorSchema = z.enum(SLEEP_DISRUPTOR_OPTIONS);
const governmentAssistanceSchema = z.enum(GOVERNMENT_ASSISTANCE_OPTIONS);
const transportationModeSchema = z.enum(TRANSPORTATION_MODE_OPTIONS);
const homeDeviceSchema = z.enum(HOME_DEVICE_OPTIONS);

const optionalTrimmedString = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

export const intakeMemberSchema = z.object({
  id: z.string().min(1),
  fullName: z.string().trim().min(2),
  sex: sexSchema,
  age: z.coerce.number().int().min(0).max(120),
  relationshipToHead: z.string().trim().min(1),
  civilStatus: z.string().trim().min(1),
  educationalAttainment: z.string().trim().min(1),
  occupation: z.string().trim().min(1),
  monthlyIncome: z.coerce.number().min(0),
});

export const intakeSchema = z
  .object({
    status: z.enum(["DRAFT", "SUBMITTED"]).optional(),
    savedAt: z.string().optional(),
    basicHousehold: z.object({
      headOfHousehold: z.string().trim().min(2),
      address: z.string().trim().min(5),
      civilStatus: headCivilStatusSchema,
      civilStatusOther: optionalTrimmedString,
      sex: sexSchema,
      contactNumber: z.string().trim(),
      educationalBackground: z.string().trim().min(1),
      lastGradeCompleted: z.string().trim().min(1),
      sectorTags: z.array(sectorTagSchema).min(1),
      sectorOther: optionalTrimmedString,
    }),
    members: z.array(intakeMemberSchema).min(1),
    housingSanitation: z.object({
      houseType: houseTypeSchema,
      hasElectricity: z.boolean(),
      hasInternet: z.boolean(),
      wasteDisposal: wasteDisposalSchema,
      waterSource: waterSourceSchema,
      waterSourceOther: optionalTrimmedString,
      toiletFacility: toiletFacilitySchema,
      backgroundGardening: z.array(gardeningSchema),
      backgroundOther: optionalTrimmedString,
      pets: z.array(petSchema),
      petOther: optionalTrimmedString,
      floodProne: z.boolean(),
      floodMonitoringChannel: floodMonitoringSchema,
      solarLampPostNearby: z.boolean(),
      hasCctv: z.boolean(),
    }),
    healthNutrition: z.object({
      mealsPerDay: z.coerce.number().int().min(1).max(12),
      signsOfMalnutrition: z.boolean(),
      weeklyFoodBudget: z.coerce.number().min(0),
      foodsUsuallyBought: z.string().trim().min(1),
      childSnackFoods: z.string().trim().min(1),
      foodStorage: z.array(foodStorageSchema).min(1),
      foodStorageOther: optionalTrimmedString,
      facilityUsageMoments: z.array(facilityUsageSchema).min(1),
      facilityUsageOther: optionalTrimmedString,
      firstConsultedContacts: z.array(consultedContactSchema).min(1),
      firstConsultedOther: optionalTrimmedString,
      unmetMedicalNeed: z.boolean(),
      unmetMedicalReasons: z.array(unmetMedicalReasonSchema),
      unmetMedicalReasonOther: optionalTrimmedString,
      accessToHealthcare: z.boolean(),
      hasHealthInsurance: z.boolean(),
      illnessInHousehold: z.boolean(),
      illnessDetails: optionalTrimmedString,
      pregnantPresent: z.boolean(),
      pregnancyAge: optionalTrimmedString,
      prenatalSupervision: z.boolean(),
      prenatalSupervisor: optionalTrimmedString,
      recentBirth: z.boolean(),
      deliveryAttendants: z.array(deliveryAttendantSchema),
      deliveryAttendantOther: optionalTrimmedString,
      deliveryLocation: deliveryLocationSchema.optional(),
      babyVaccinationDetails: optionalTrimmedString,
      sleepHours: z.coerce.number().int().min(0).max(24),
      sleepHoursOther: optionalTrimmedString,
      sleepDisruptors: z.array(sleepDisruptorSchema),
      sleepDisruptorOther: optionalTrimmedString,
    }),
    educationLivelihood: z.object({
      schoolAgeChildrenEnrolled: z.boolean(),
      nonEnrollmentReasons: z.array(unmetMedicalReasonSchema),
      nonEnrollmentReasonOther: optionalTrimmedString,
      mainSourceOfIncome: z.string().trim().min(1),
      incomeSufficient: z.boolean(),
      governmentAssistance: z.array(governmentAssistanceSchema).min(1),
      governmentAssistanceOther: optionalTrimmedString,
    }),
    socialParticipation: z.object({
      inCommunityOrganization: z.boolean(),
      communityOrganizationDetails: optionalTrimmedString,
    }),
    vulnerability: z.object({
      seniorPresent: z.boolean(),
      pwdPresent: z.boolean(),
      pwdDetails: optionalTrimmedString,
      transportationModes: z.array(transportationModeSchema).min(1),
      homeDevices: z.array(homeDeviceSchema).min(1),
      homeDeviceOther: optionalTrimmedString,
      finalObservation: z.string().trim().min(1),
    }),
    consent: z.object({
      intervieweeName: optionalTrimmedString,
      intervieweeSignaturePresent: z.literal(true),
      interviewerName: z.string().trim().min(2),
      interviewerSignaturePresent: z.literal(true),
      designation: z.string().trim(),
      affiliation: optionalTrimmedString,
      dateAccomplished: z.string().trim().min(1),
      privacyNoticeAccepted: z.literal(true),
      certificationAccepted: z.literal(true),
    }),
  })
  .superRefine((value, ctx) => {
    const { basicHousehold, housingSanitation, healthNutrition, educationLivelihood } =
      value;

    if (
      basicHousehold.civilStatus === "OTHER" &&
      !basicHousehold.civilStatusOther
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["basicHousehold", "civilStatusOther"],
        message: "Specify the head of household civil status.",
      });
    }

    if (
      basicHousehold.sectorTags.includes("OTHER") &&
      !basicHousehold.sectorOther
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["basicHousehold", "sectorOther"],
        message: "Specify the household sector when 'Other' is selected.",
      });
    }

    if (
      housingSanitation.waterSource === "RIVER_OR_OTHER" &&
      !housingSanitation.waterSourceOther
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["housingSanitation", "waterSourceOther"],
        message: "Specify the water source for river or other selections.",
      });
    }

    if (
      housingSanitation.backgroundGardening.includes("OTHER") &&
      !housingSanitation.backgroundOther
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["housingSanitation", "backgroundOther"],
        message: "Specify the background gardening item.",
      });
    }

    if (housingSanitation.pets.includes("OTHER") && !housingSanitation.petOther) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["housingSanitation", "petOther"],
        message: "Specify the pet when 'Other' is selected.",
      });
    }

    if (
      healthNutrition.foodStorage.includes("OTHER") &&
      !healthNutrition.foodStorageOther
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["healthNutrition", "foodStorageOther"],
        message: "Specify the alternate food storage.",
      });
    }

    if (
      healthNutrition.facilityUsageMoments.includes("OTHER") &&
      !healthNutrition.facilityUsageOther
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["healthNutrition", "facilityUsageOther"],
        message: "Specify the alternate facility usage moment.",
      });
    }

    if (
      healthNutrition.firstConsultedContacts.includes("OTHER") &&
      !healthNutrition.firstConsultedOther
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["healthNutrition", "firstConsultedOther"],
        message: "Specify the alternate first consulted contact.",
      });
    }

    if (healthNutrition.unmetMedicalNeed) {
      if (healthNutrition.unmetMedicalReasons.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["healthNutrition", "unmetMedicalReasons"],
          message: "Select at least one unmet medical reason.",
        });
      }
    } else if (healthNutrition.unmetMedicalReasons.length > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["healthNutrition", "unmetMedicalReasons"],
        message: "Clear unmet medical reasons when there was no unmet medical need.",
      });
    }

    if (
      healthNutrition.unmetMedicalReasons.includes("OTHER") &&
      !healthNutrition.unmetMedicalReasonOther
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["healthNutrition", "unmetMedicalReasonOther"],
        message: "Specify the alternate unmet medical reason.",
      });
    }

    if (healthNutrition.illnessInHousehold && !healthNutrition.illnessDetails) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["healthNutrition", "illnessDetails"],
        message: "Describe the illness in the household.",
      });
    }

    if (healthNutrition.pregnantPresent && !healthNutrition.pregnancyAge) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["healthNutrition", "pregnancyAge"],
        message: "Provide the age of pregnancy.",
      });
    }

    if (
      healthNutrition.prenatalSupervision &&
      !healthNutrition.prenatalSupervisor
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["healthNutrition", "prenatalSupervisor"],
        message: "Specify to whom and where prenatal supervision was provided.",
      });
    }

    if (healthNutrition.recentBirth) {
      if (healthNutrition.deliveryAttendants.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["healthNutrition", "deliveryAttendants"],
          message: "Select who attended the delivery.",
        });
      }

      if (!healthNutrition.deliveryLocation) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["healthNutrition", "deliveryLocation"],
          message: "Select where the baby was delivered.",
        });
      }

      if (!healthNutrition.babyVaccinationDetails) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["healthNutrition", "babyVaccinationDetails"],
          message: "Specify the baby vaccination details.",
        });
      }
    }

    if (
      healthNutrition.deliveryAttendants.includes("OTHER") &&
      !healthNutrition.deliveryAttendantOther
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["healthNutrition", "deliveryAttendantOther"],
        message: "Specify the other delivery attendant.",
      });
    }

    if (
      healthNutrition.sleepHours !== 2 &&
      healthNutrition.sleepHours !== 4 &&
      healthNutrition.sleepHours !== 8 &&
      !healthNutrition.sleepHoursOther
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["healthNutrition", "sleepHoursOther"],
        message: "Specify the alternate sleep duration.",
      });
    }

    if (
      healthNutrition.sleepDisruptors.includes("OTHER") &&
      !healthNutrition.sleepDisruptorOther
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["healthNutrition", "sleepDisruptorOther"],
        message: "Specify the other sleep disruption reason.",
      });
    }

    if (!educationLivelihood.schoolAgeChildrenEnrolled) {
      if (educationLivelihood.nonEnrollmentReasons.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["educationLivelihood", "nonEnrollmentReasons"],
          message: "Select at least one non-enrollment reason.",
        });
      }
    } else if (educationLivelihood.nonEnrollmentReasons.length > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["educationLivelihood", "nonEnrollmentReasons"],
        message: "Clear non-enrollment reasons when all school-age children are enrolled.",
      });
    }

    if (
      educationLivelihood.nonEnrollmentReasons.includes("OTHER") &&
      !educationLivelihood.nonEnrollmentReasonOther
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["educationLivelihood", "nonEnrollmentReasonOther"],
        message: "Specify the other non-enrollment reason.",
      });
    }

    if (
      educationLivelihood.governmentAssistance.includes("OTHER") &&
      !educationLivelihood.governmentAssistanceOther
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["educationLivelihood", "governmentAssistanceOther"],
        message: "Specify the other government assistance.",
      });
    }

    if (
      value.socialParticipation.inCommunityOrganization &&
      !value.socialParticipation.communityOrganizationDetails
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["socialParticipation", "communityOrganizationDetails"],
        message: "Specify the community organization.",
      });
    }

    if (value.vulnerability.pwdPresent && !value.vulnerability.pwdDetails) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["vulnerability", "pwdDetails"],
        message: "Specify the disability present in the household.",
      });
    }

    if (
      value.vulnerability.homeDevices.includes("OTHER") &&
      !value.vulnerability.homeDeviceOther
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["vulnerability", "homeDeviceOther"],
        message: "Specify the additional home device.",
      });
    }

    if (!value.consent.designation && !value.consent.affiliation) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["consent", "designation"],
        message: "Provide a designation or affiliation.",
      });
    }
  });

const requiredWorkbookSheets = {
  Households: [...HOUSEHOLD_MASTER_HEADERS],
  Members: [...HOUSEHOLD_MEMBERS_HEADERS],
  Profiles: [...PROFILE_RESPONSES_HEADERS],
};

type RowRecord = Record<string, unknown>;

export function validateWorkbookShape(workbook: Record<string, RowRecord[]>) {
  const errors: { sheet: string; row?: number; message: string }[] = [];

  for (const [sheetName, headers] of Object.entries(requiredWorkbookSheets)) {
    const rows = workbook[sheetName];

    if (!rows) {
      errors.push({ sheet: sheetName, message: "Missing required sheet." });
      continue;
    }

    const sample = rows[0] ?? {};

    for (const header of headers) {
      if (!(header in sample)) {
        errors.push({
          sheet: sheetName,
          message: `Missing required column '${header}'.`,
        });
      }
    }

    rows.forEach((row, index) => {
      if (
        sheetName === "Households" &&
        (!row.household_id || !row.head_of_household || !row.address)
      ) {
        errors.push({
          sheet: sheetName,
          row: index + 2,
          message:
            "Household rows must include household_id, head_of_household, and address.",
        });
      }

      if (sheetName === "Members" && (!row.household_id || !row.full_name)) {
        errors.push({
          sheet: sheetName,
          row: index + 2,
          message: "Member rows must include household_id and full_name.",
        });
      }

      if (sheetName === "Profiles" && (!row.household_id || !row.profile_id)) {
        errors.push({
          sheet: sheetName,
          row: index + 2,
          message: "Profile rows must include household_id and profile_id.",
        });
      }
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    requiredWorkbookSheets,
  };
}
