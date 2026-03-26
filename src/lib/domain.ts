export const USER_ROLES = [
  "ADMIN",
  "PROGRAM_MANAGER",
  "PARTNER_ENCODER",
  "ANALYST",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const PROFILE_STATUSES = [
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
] as const;

export type ProfileStatus = (typeof PROFILE_STATUSES)[number];

export type Sex = "MALE" | "FEMALE";
export type CivilStatus = "SINGLE" | "MARRIED" | "OTHER";
export type SectorTag =
  | "INDIGENOUS_PEOPLES"
  | "URBAN_POOR"
  | "MIGRANTS"
  | "OTHER";
export type HouseType = "OWNED" | "RENTED" | "SHARED";
export type ToiletFacility = "OWNED" | "SHARED";
export type WaterSource = "PIPED" | "DELIVERED" | "WELL" | "RIVER_OR_OTHER";
export type WasteDisposal = "MUNICIPAL_SERVICE" | "BURNED" | "OPEN_DUMPING";
export type FloodMonitoringChannel =
  | "SMS"
  | "SOCIAL_MEDIA"
  | "PUBLIC_ADDRESS_SYSTEM"
  | "NONE";
export type AssistanceType = "4Ps" | "SAP" | "MEDICAL" | "FOOD" | "OTHER";
export type ReferralStatus = "OPEN" | "IN_PROGRESS" | "CLOSED";
export type FollowUpStatus = "DUE" | "DONE" | "OVERDUE";
export type VulnerabilityBand = "STABLE" | "ELEVATED" | "HIGH";

export type DemoUser = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  organizationId: string;
  organizationName: string;
};

export type Organization = {
  id: string;
  name: string;
  barangays: string[];
};

export type HouseholdMember = {
  id: string;
  fullName: string;
  sex: Sex;
  age: number;
  relationshipToHead: string;
  civilStatus: CivilStatus;
  educationalAttainment: string;
  occupation: string;
  monthlyIncome: number;
};

export type BasicHouseholdSection = {
  headOfHousehold: string;
  address: string;
  civilStatus: CivilStatus;
  sex: Sex;
  contactNumber: string;
  educationalBackground: string;
  lastGradeCompleted: string;
  sectorTags: SectorTag[];
  sectorOther?: string;
};

export type HousingSanitationSection = {
  houseType: HouseType;
  hasElectricity: boolean;
  hasInternet: boolean;
  wasteDisposal: WasteDisposal[];
  waterSource: WaterSource[];
  toiletFacility: ToiletFacility;
  backgroundGardening: string[];
  pets: string[];
  floodProne: boolean;
  floodMonitoringChannels: FloodMonitoringChannel[];
  solarLampPostNearby: boolean;
  hasCctv: boolean;
};

export type HealthNutritionSection = {
  mealsPerDay: number;
  signsOfMalnutrition: boolean;
  weeklyFoodBudget: number;
  foodsUsuallyBought: string;
  childSnackFoods: string;
  foodStorage: string[];
  facilityUsageMoments: string[];
  firstConsultedContacts: string[];
  unmetMedicalNeed: boolean;
  unmetMedicalReasons: string[];
  accessToHealthcare: boolean;
  hasHealthInsurance: boolean;
  illnessInHousehold: boolean;
  illnessDetails?: string;
  pregnantPresent: boolean;
  pregnancyAgeWeeks?: number;
  prenatalSupervision: boolean;
  prenatalSupervisor?: string;
  recentBirth: boolean;
  deliveryAttendants: string[];
  deliveryLocation?: string;
  babyVaccinated?: boolean;
  sleepHours: number;
  sleepDisruptors: string[];
};

export type EducationLivelihoodSection = {
  schoolAgeChildrenEnrolled: boolean;
  nonEnrollmentReasons: string[];
  mainSourceOfIncome: string;
  incomeSufficient: boolean;
  governmentAssistance: AssistanceType[];
};

export type SocialParticipationSection = {
  inCommunityOrganization: boolean;
  organizationNames: string[];
};

export type VulnerabilitySection = {
  seniorPresent: boolean;
  pwdPresent: boolean;
  pwdDetails?: string;
  transportationModes: string[];
  homeDevices: string[];
  finalObservation: string;
};

export type ConsentSection = {
  intervieweeName?: string;
  intervieweeSignaturePresent: boolean;
  interviewerName: string;
  designation: string;
  dateAccomplished: string;
  privacyNoticeAccepted: boolean;
  certificationAccepted: boolean;
};

export type HouseholdProfile = {
  id: string;
  version: number;
  status: ProfileStatus;
  collectedAt: string;
  submittedAt?: string;
  basicHousehold: BasicHouseholdSection;
  members: HouseholdMember[];
  housingSanitation: HousingSanitationSection;
  healthNutrition: HealthNutritionSection;
  educationLivelihood: EducationLivelihoodSection;
  socialParticipation: SocialParticipationSection;
  vulnerability: VulnerabilitySection;
  consent: ConsentSection;
  rawSnapshot: Record<string, unknown>;
};

export type AssistanceRecord = {
  id: string;
  type: AssistanceType;
  description: string;
  grantedAt: string;
  source: string;
};

export type Referral = {
  id: string;
  title: string;
  owner: string;
  status: ReferralStatus;
  dueDate: string;
  note: string;
};

export type FollowUp = {
  id: string;
  scheduledAt: string;
  status: FollowUpStatus;
  owner: string;
  note: string;
};

export type HouseholdRecord = {
  id: string;
  barangay: string;
  purok: string;
  organizationId: string;
  organizationName: string;
  assignedEncoderId: string;
  assignedEncoderName: string;
  createdAt: string;
  updatedAt: string;
  lastContactAt: string;
  profile: HouseholdProfile;
  assistanceRecords: AssistanceRecord[];
  referrals: Referral[];
  followUps: FollowUp[];
};

export type RiskScore = {
  total: number;
  band: VulnerabilityBand;
  criticalFlags: string[];
  domainScores: {
    healthAccess: number;
    nutrition: number;
    education: number;
    livelihood: number;
    housingEnvironment: number;
    dependency: number;
  };
};

export type Household360 = {
  household: HouseholdRecord;
  risk: RiskScore;
  peopleCount: number;
  openReferrals: number;
  pendingFollowUps: number;
  dataCompleteness: number;
};

export const HOUSEHOLD_MASTER_HEADERS = [
  "household_id",
  "organization_name",
  "barangay",
  "purok",
  "head_of_household",
  "address",
  "contact_number",
  "sector_tags",
  "assigned_encoder",
  "profile_status",
  "collected_at",
  "submitted_at",
] as const;

export const HOUSEHOLD_MEMBERS_HEADERS = [
  "household_id",
  "member_id",
  "full_name",
  "sex",
  "age",
  "relationship_to_head",
  "civil_status",
  "educational_attainment",
  "occupation",
  "monthly_income",
] as const;

export const PROFILE_RESPONSES_HEADERS = [
  "household_id",
  "profile_id",
  "version",
  "house_type",
  "has_electricity",
  "has_internet",
  "waste_disposal",
  "water_source",
  "toilet_facility",
  "flood_prone",
  "flood_monitoring_channels",
  "meals_per_day",
  "signs_of_malnutrition",
  "weekly_food_budget",
  "unmet_medical_need",
  "unmet_medical_reasons",
  "access_to_healthcare",
  "has_health_insurance",
  "pregnant_present",
  "prenatal_supervision",
  "school_age_children_enrolled",
  "non_enrollment_reasons",
  "main_source_of_income",
  "income_sufficient",
  "government_assistance",
  "community_organization",
  "senior_present",
  "pwd_present",
  "transportation_modes",
  "home_devices",
  "final_observation",
  "privacy_accepted",
  "certification_accepted",
] as const;

export const DEMO_ROLE_COPY: Record<UserRole, string> = {
  ADMIN: "Full operational control and audit visibility.",
  PROGRAM_MANAGER: "Sees household detail, queues, and partner performance.",
  PARTNER_ENCODER: "Can create and maintain assigned submissions.",
  ANALYST: "Aggregate insights with household PII masked.",
};
