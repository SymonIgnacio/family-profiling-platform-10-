import type { HouseholdRecord, RiskScore, VulnerabilityBand } from "@/lib/domain";

function clamp(value: number) {
  return Math.max(0, Math.min(100, value));
}

function bandForScore(score: number): VulnerabilityBand {
  if (score >= 70) {
    return "HIGH";
  }

  if (score >= 45) {
    return "ELEVATED";
  }

  return "STABLE";
}

export function scoreHousehold(household: HouseholdRecord): RiskScore {
  const criticalFlags: string[] = [];
  const { healthNutrition, educationLivelihood, housingSanitation, vulnerability } =
    household.profile;
  const memberCount = household.profile.members.length;

  let healthAccess = 0;
  let nutrition = 0;
  let education = 0;
  let livelihood = 0;
  let housingEnvironment = 0;
  let dependency = 0;

  if (healthNutrition.unmetMedicalNeed) {
    healthAccess += 42;
    criticalFlags.push("Needed medical help but did not consult");
  }

  if (!healthNutrition.accessToHealthcare) {
    healthAccess += 18;
  }

  if (!healthNutrition.hasHealthInsurance) {
    healthAccess += 12;
  }

  if (healthNutrition.pregnantPresent && !healthNutrition.prenatalSupervision) {
    healthAccess += 28;
    criticalFlags.push("Pregnant without prenatal supervision");
  }

  if (healthNutrition.signsOfMalnutrition) {
    nutrition += 44;
    criticalFlags.push("Signs of malnutrition");
  }

  if (healthNutrition.mealsPerDay <= 2) {
    nutrition += 20;
  }

  if (healthNutrition.weeklyFoodBudget < 2000) {
    nutrition += 14;
  }

  if (!educationLivelihood.schoolAgeChildrenEnrolled) {
    education += 48;
    criticalFlags.push("School-age children not enrolled");
  }

  if (educationLivelihood.nonEnrollmentReasons.length > 0) {
    education += 12;
  }

  if (!educationLivelihood.incomeSufficient) {
    livelihood += 40;
    criticalFlags.push("Income insufficient for monthly needs");
  }

  if (
    educationLivelihood.mainSourceOfIncome.toLowerCase().includes("day") ||
    educationLivelihood.mainSourceOfIncome.toLowerCase().includes("seasonal")
  ) {
    livelihood += 12;
  }

  if (housingSanitation.floodProne) {
    housingEnvironment += 30;
  }

  if (
    housingSanitation.floodProne &&
    housingSanitation.floodMonitoringChannels.includes("NONE")
  ) {
    housingEnvironment += 24;
    criticalFlags.push("Flood-prone area with weak alert access");
  }

  if (housingSanitation.wasteDisposal.includes("OPEN_DUMPING")) {
    housingEnvironment += 14;
  }

  if (housingSanitation.toiletFacility === "SHARED") {
    housingEnvironment += 10;
  }

  if (vulnerability.seniorPresent) {
    dependency += 18;
  }

  if (vulnerability.pwdPresent) {
    dependency += 20;
  }

  if (memberCount >= 5) {
    dependency += 8;
  }

  const domainScores = {
    healthAccess: clamp(healthAccess),
    nutrition: clamp(nutrition),
    education: clamp(education),
    livelihood: clamp(livelihood),
    housingEnvironment: clamp(housingEnvironment),
    dependency: clamp(dependency),
  };

  const average =
    (domainScores.healthAccess +
      domainScores.nutrition +
      domainScores.education +
      domainScores.livelihood +
      domainScores.housingEnvironment +
      domainScores.dependency) /
    6;
  const total = clamp(average + criticalFlags.length * 3);

  return {
    total,
    band: bandForScore(total),
    criticalFlags,
    domainScores,
  };
}
