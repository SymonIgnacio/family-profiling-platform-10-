import * as XLSX from "xlsx";

import {
  HOUSEHOLD_MASTER_HEADERS,
  HOUSEHOLD_MEMBERS_HEADERS,
  PROFILE_RESPONSES_HEADERS,
} from "@/lib/domain";
import { listHouseholdRecords } from "@/lib/repository";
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

export async function buildExportWorkbook() {
  const households = await listHouseholdRecords();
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
      head_civil_status: household.profile.basicHousehold.civilStatus,
      head_civil_status_other:
        household.profile.basicHousehold.civilStatusOther ?? "",
      head_sex: household.profile.basicHousehold.sex,
      contact_number: household.profile.basicHousehold.contactNumber,
      educational_background: household.profile.basicHousehold.educationalBackground,
      last_grade_completed: household.profile.basicHousehold.lastGradeCompleted,
      sector_tags: household.profile.basicHousehold.sectorTags.join("|"),
      sector_other: household.profile.basicHousehold.sectorOther ?? "",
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
      waste_disposal: household.profile.housingSanitation.wasteDisposal,
      water_source: household.profile.housingSanitation.waterSource,
      water_source_other: household.profile.housingSanitation.waterSourceOther ?? "",
      toilet_facility: household.profile.housingSanitation.toiletFacility,
      background_gardening:
        household.profile.housingSanitation.backgroundGardening.join("|"),
      background_other: household.profile.housingSanitation.backgroundOther ?? "",
      pets: household.profile.housingSanitation.pets.join("|"),
      pet_other: household.profile.housingSanitation.petOther ?? "",
      flood_prone: household.profile.housingSanitation.floodProne,
      flood_monitoring_channel:
        household.profile.housingSanitation.floodMonitoringChannel,
      solar_lamp_post_nearby:
        household.profile.housingSanitation.solarLampPostNearby,
      has_cctv: household.profile.housingSanitation.hasCctv,
      meals_per_day: household.profile.healthNutrition.mealsPerDay,
      signs_of_malnutrition:
        household.profile.healthNutrition.signsOfMalnutrition,
      weekly_food_budget: household.profile.healthNutrition.weeklyFoodBudget,
      foods_usually_bought: household.profile.healthNutrition.foodsUsuallyBought,
      child_snack_foods: household.profile.healthNutrition.childSnackFoods,
      food_storage: household.profile.healthNutrition.foodStorage.join("|"),
      food_storage_other: household.profile.healthNutrition.foodStorageOther ?? "",
      facility_usage_moments:
        household.profile.healthNutrition.facilityUsageMoments.join("|"),
      facility_usage_other:
        household.profile.healthNutrition.facilityUsageOther ?? "",
      first_consulted_contacts:
        household.profile.healthNutrition.firstConsultedContacts.join("|"),
      first_consulted_other:
        household.profile.healthNutrition.firstConsultedOther ?? "",
      unmet_medical_need: household.profile.healthNutrition.unmetMedicalNeed,
      unmet_medical_reasons:
        household.profile.healthNutrition.unmetMedicalReasons.join("|"),
      unmet_medical_reason_other:
        household.profile.healthNutrition.unmetMedicalReasonOther ?? "",
      access_to_healthcare: household.profile.healthNutrition.accessToHealthcare,
      has_health_insurance: household.profile.healthNutrition.hasHealthInsurance,
      illness_in_household: household.profile.healthNutrition.illnessInHousehold,
      illness_details: household.profile.healthNutrition.illnessDetails ?? "",
      pregnant_present: household.profile.healthNutrition.pregnantPresent,
      pregnancy_age: household.profile.healthNutrition.pregnancyAge ?? "",
      prenatal_supervision:
        household.profile.healthNutrition.prenatalSupervision,
      prenatal_supervisor:
        household.profile.healthNutrition.prenatalSupervisor ?? "",
      recent_birth: household.profile.healthNutrition.recentBirth,
      delivery_attendants:
        household.profile.healthNutrition.deliveryAttendants.join("|"),
      delivery_attendant_other:
        household.profile.healthNutrition.deliveryAttendantOther ?? "",
      delivery_location: household.profile.healthNutrition.deliveryLocation ?? "",
      baby_vaccination_details:
        household.profile.healthNutrition.babyVaccinationDetails ?? "",
      sleep_hours: household.profile.healthNutrition.sleepHours,
      sleep_hours_other: household.profile.healthNutrition.sleepHoursOther ?? "",
      sleep_disruptors:
        household.profile.healthNutrition.sleepDisruptors.join("|"),
      sleep_disruptor_other:
        household.profile.healthNutrition.sleepDisruptorOther ?? "",
      school_age_children_enrolled:
        household.profile.educationLivelihood.schoolAgeChildrenEnrolled,
      non_enrollment_reasons:
        household.profile.educationLivelihood.nonEnrollmentReasons.join("|"),
      non_enrollment_reason_other:
        household.profile.educationLivelihood.nonEnrollmentReasonOther ?? "",
      main_source_of_income:
        household.profile.educationLivelihood.mainSourceOfIncome,
      income_sufficient: household.profile.educationLivelihood.incomeSufficient,
      government_assistance:
        household.profile.educationLivelihood.governmentAssistance.join("|"),
      government_assistance_other:
        household.profile.educationLivelihood.governmentAssistanceOther ?? "",
      in_community_organization:
        household.profile.socialParticipation.inCommunityOrganization,
      community_organization_details:
        household.profile.socialParticipation.communityOrganizationDetails ?? "",
      senior_present: household.profile.vulnerability.seniorPresent,
      pwd_present: household.profile.vulnerability.pwdPresent,
      pwd_details: household.profile.vulnerability.pwdDetails ?? "",
      transportation_modes:
        household.profile.vulnerability.transportationModes.join("|"),
      home_devices: household.profile.vulnerability.homeDevices.join("|"),
      home_device_other: household.profile.vulnerability.homeDeviceOther ?? "",
      final_observation: household.profile.vulnerability.finalObservation,
      interviewee_name: household.profile.consent.intervieweeName ?? "",
      interviewee_signature_present:
        household.profile.consent.intervieweeSignaturePresent,
      interviewer_name: household.profile.consent.interviewerName,
      interviewer_signature_present:
        household.profile.consent.interviewerSignaturePresent,
      designation: household.profile.consent.designation,
      affiliation: household.profile.consent.affiliation ?? "",
      privacy_notice_accepted:
        household.profile.consent.privacyNoticeAccepted,
      certification_accepted:
        household.profile.consent.certificationAccepted,
      date_accomplished: household.profile.consent.dateAccomplished,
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

export async function exportHouseholdCsv() {
  const households = await listHouseholdRecords();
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
