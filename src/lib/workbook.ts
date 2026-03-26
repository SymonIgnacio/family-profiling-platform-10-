import * as XLSX from "xlsx";

import {
  HOUSEHOLD_MASTER_HEADERS,
  HOUSEHOLD_MEMBERS_HEADERS,
  PROFILE_RESPONSES_HEADERS,
} from "@/lib/domain";
import { households } from "@/lib/mock-data";
import { scoreHousehold } from "@/lib/risk";

function appendSheet(
  workbook: XLSX.WorkBook,
  sheetName: string,
  rows: Record<string, unknown>[],
) {
  const sheet = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(workbook, sheet, sheetName);
}

export function buildTemplateWorkbook() {
  const workbook = XLSX.utils.book_new();

  appendSheet(workbook, "Households", [
    Object.fromEntries(
      HOUSEHOLD_MASTER_HEADERS.map((header) => [
        header,
        header === "household_id" ? "HH-100" : "",
      ]),
    ),
  ]);

  appendSheet(workbook, "Members", [
    Object.fromEntries(
      HOUSEHOLD_MEMBERS_HEADERS.map((header) => [
        header,
        header === "household_id" ? "HH-100" : "",
      ]),
    ),
  ]);

  appendSheet(workbook, "Profiles", [
    Object.fromEntries(
      PROFILE_RESPONSES_HEADERS.map((header) => [
        header,
        header === "household_id" ? "HH-100" : "",
      ]),
    ),
  ]);

  return workbook;
}

export function buildExportWorkbook() {
  const workbook = XLSX.utils.book_new();

  appendSheet(
    workbook,
    "Households",
    households.map((household) => ({
      household_id: household.id,
      organization_name: household.organizationName,
      barangay: household.barangay,
      purok: household.purok,
      head_of_household: household.profile.basicHousehold.headOfHousehold,
      address: household.profile.basicHousehold.address,
      contact_number: household.profile.basicHousehold.contactNumber,
      sector_tags: household.profile.basicHousehold.sectorTags.join("|"),
      assigned_encoder: household.assignedEncoderName,
      profile_status: household.profile.status,
      collected_at: household.profile.collectedAt,
      submitted_at: household.profile.submittedAt ?? "",
    })),
  );

  appendSheet(
    workbook,
    "Members",
    households.flatMap((household) =>
      household.profile.members.map((member) => ({
        household_id: household.id,
        member_id: member.id,
        full_name: member.fullName,
        sex: member.sex,
        age: member.age,
        relationship_to_head: member.relationshipToHead,
        civil_status: member.civilStatus,
        educational_attainment: member.educationalAttainment,
        occupation: member.occupation,
        monthly_income: member.monthlyIncome,
      })),
    ),
  );

  appendSheet(
    workbook,
    "Profiles",
    households.map((household) => ({
      household_id: household.id,
      profile_id: household.profile.id,
      version: household.profile.version,
      house_type: household.profile.housingSanitation.houseType,
      has_electricity: household.profile.housingSanitation.hasElectricity,
      has_internet: household.profile.housingSanitation.hasInternet,
      waste_disposal: household.profile.housingSanitation.wasteDisposal.join("|"),
      water_source: household.profile.housingSanitation.waterSource.join("|"),
      toilet_facility: household.profile.housingSanitation.toiletFacility,
      flood_prone: household.profile.housingSanitation.floodProne,
      flood_monitoring_channels:
        household.profile.housingSanitation.floodMonitoringChannels.join("|"),
      meals_per_day: household.profile.healthNutrition.mealsPerDay,
      signs_of_malnutrition: household.profile.healthNutrition.signsOfMalnutrition,
      weekly_food_budget: household.profile.healthNutrition.weeklyFoodBudget,
      unmet_medical_need: household.profile.healthNutrition.unmetMedicalNeed,
      unmet_medical_reasons:
        household.profile.healthNutrition.unmetMedicalReasons.join("|"),
      access_to_healthcare: household.profile.healthNutrition.accessToHealthcare,
      has_health_insurance: household.profile.healthNutrition.hasHealthInsurance,
      pregnant_present: household.profile.healthNutrition.pregnantPresent,
      prenatal_supervision: household.profile.healthNutrition.prenatalSupervision,
      school_age_children_enrolled:
        household.profile.educationLivelihood.schoolAgeChildrenEnrolled,
      non_enrollment_reasons:
        household.profile.educationLivelihood.nonEnrollmentReasons.join("|"),
      main_source_of_income:
        household.profile.educationLivelihood.mainSourceOfIncome,
      income_sufficient: household.profile.educationLivelihood.incomeSufficient,
      government_assistance:
        household.profile.educationLivelihood.governmentAssistance.join("|"),
      community_organization:
        household.profile.socialParticipation.organizationNames.join("|"),
      senior_present: household.profile.vulnerability.seniorPresent,
      pwd_present: household.profile.vulnerability.pwdPresent,
      transportation_modes:
        household.profile.vulnerability.transportationModes.join("|"),
      home_devices: household.profile.vulnerability.homeDevices.join("|"),
      final_observation: household.profile.vulnerability.finalObservation,
      privacy_accepted: household.profile.consent.privacyNoticeAccepted,
      certification_accepted: household.profile.consent.certificationAccepted,
    })),
  );

  return workbook;
}

export function workbookToBuffer(workbook: XLSX.WorkBook) {
  return XLSX.write(workbook, {
    type: "buffer",
    bookType: "xlsx",
  });
}

export function exportHouseholdCsv() {
  const rows = households.map((household) => ({
    household_id: household.id,
    barangay: household.barangay,
    head_of_household: household.profile.basicHousehold.headOfHousehold,
    profile_status: household.profile.status,
    vulnerability_band: scoreHousehold(household).band,
    assigned_encoder: household.assignedEncoderName,
  }));

  return XLSX.utils.sheet_to_csv(XLSX.utils.json_to_sheet(rows));
}

export function workbookToJson(buffer: ArrayBuffer) {
  const workbook = XLSX.read(buffer, { type: "array" });
  return Object.fromEntries(
    workbook.SheetNames.map((sheetName) => [
      sheetName,
      XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[sheetName], {
        defval: "",
      }),
    ]),
  );
}
