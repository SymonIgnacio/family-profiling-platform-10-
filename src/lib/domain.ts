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

export const REVIEW_STATES = ["PENDING", "APPROVED", "RETURNED"] as const;

export type ReviewState = (typeof REVIEW_STATES)[number];

export const HEAD_CIVIL_STATUSES = [
  "SINGLE",
  "MARRIED",
  "OTHER",
  "UNKNOWN",
] as const;

export type HeadCivilStatus = (typeof HEAD_CIVIL_STATUSES)[number];
export type Sex = "MALE" | "FEMALE" | "UNSPECIFIED";

export const SECTOR_TAGS = [
  "INDIGENOUS_PEOPLES",
  "URBAN_POOR",
  "MIGRANTS",
  "OTHER",
] as const;

export type SectorTag = (typeof SECTOR_TAGS)[number];

export const HOUSE_TYPES = ["OWNED", "RENTED", "SHARED"] as const;
export type HouseType = (typeof HOUSE_TYPES)[number];

export const TOILET_FACILITIES = ["OWNED", "SHARED"] as const;
export type ToiletFacility = (typeof TOILET_FACILITIES)[number];

export const WATER_SOURCES = [
  "PIPED",
  "DELIVERED",
  "WELL",
  "RIVER_OR_OTHER",
] as const;

export type WaterSource = (typeof WATER_SOURCES)[number];

export const WASTE_DISPOSAL_OPTIONS = [
  "MUNICIPAL_SERVICE",
  "BURNED",
  "OPEN_DUMPING",
] as const;

export type WasteDisposal = (typeof WASTE_DISPOSAL_OPTIONS)[number];

export const GARDENING_OPTIONS = [
  "FRUIT_BEARING",
  "VEGETABLES",
  "HERBAL",
  "OTHER",
] as const;

export type GardeningOption = (typeof GARDENING_OPTIONS)[number];

export const PET_OPTIONS = ["DOG", "CAT", "OTHER"] as const;
export type PetOption = (typeof PET_OPTIONS)[number];

export const FLOOD_MONITORING_OPTIONS = [
  "SMS_SOCIAL_MEDIA",
  "PUBLIC_ADDRESS_SYSTEM",
  "NONE",
] as const;

export type FloodMonitoringChannel = (typeof FLOOD_MONITORING_OPTIONS)[number];

export const FOOD_STORAGE_OPTIONS = [
  "REFRIGERATOR",
  "TABLE_WITH_COVER",
  "BASKET",
  "OTHER",
] as const;

export type FoodStorageOption = (typeof FOOD_STORAGE_OPTIONS)[number];

export const FACILITY_USAGE_OPTIONS = [
  "ONLY_IF_SICK",
  "PREGNANT_ABOUT_TO_DELIVER",
  "CHILD_IMMUNIZATION",
  "OTHER",
] as const;

export type FacilityUsageMoment = (typeof FACILITY_USAGE_OPTIONS)[number];

export const CONSULTED_CONTACT_OPTIONS = [
  "RURAL_HEALTH_DOCTOR",
  "ALBOLARYO",
  "NURSE",
  "OTHER",
  "SPIRITISTA",
  "PRIVATE_DOCTOR",
  "MIDWIFE",
] as const;

export type ConsultedContact = (typeof CONSULTED_CONTACT_OPTIONS)[number];

export const UNMET_MEDICAL_REASON_OPTIONS = [
  "FINANCIAL",
  "DISTANCE",
  "HEALTH",
  "WORKING",
  "OTHER",
] as const;

export type UnmetMedicalReason = (typeof UNMET_MEDICAL_REASON_OPTIONS)[number];
export type NonEnrollmentReason = UnmetMedicalReason;

export const DELIVERY_ATTENDANT_OPTIONS = [
  "DOCTOR",
  "MIDWIFE",
  "OTHER",
] as const;

export type DeliveryAttendant = (typeof DELIVERY_ATTENDANT_OPTIONS)[number];

export const DELIVERY_LOCATION_OPTIONS = [
  "AT_HOME",
  "LYING_IN",
  "HOSPITAL",
] as const;

export type DeliveryLocation = (typeof DELIVERY_LOCATION_OPTIONS)[number];

export const SLEEP_DISRUPTOR_OPTIONS = [
  "STRESS_OVERTHINKING",
  "UNCOMFORTABLE",
  "WORK",
  "OTHER",
] as const;

export type SleepDisruptor = (typeof SLEEP_DISRUPTOR_OPTIONS)[number];

export const GOVERNMENT_ASSISTANCE_OPTIONS = [
  "4Ps",
  "SAP",
  "OTHER",
  "NONE",
] as const;

export type GovernmentAssistanceOption =
  (typeof GOVERNMENT_ASSISTANCE_OPTIONS)[number];

export const TRANSPORTATION_MODE_OPTIONS = [
  "MOTORCYCLE",
  "TRICYCLE",
  "BICYCLE",
  "CAR",
  "PUBLIC_TRANSIT",
  "WALKING",
] as const;

export type TransportationMode =
  (typeof TRANSPORTATION_MODE_OPTIONS)[number];

export const HOME_DEVICE_OPTIONS = [
  "SMARTPHONE",
  "DESKTOP_COMPUTER",
  "TABLET_IPAD",
  "SMART_SPEAKER",
  "OTHER",
] as const;

export type HomeDeviceOption = (typeof HOME_DEVICE_OPTIONS)[number];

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
  civilStatus: string;
  educationalAttainment: string;
  occupation: string;
  monthlyIncome: number;
};

export type BasicHouseholdSection = {
  headOfHousehold: string;
  address: string;
  civilStatus: HeadCivilStatus;
  civilStatusOther?: string;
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
  wasteDisposal: WasteDisposal;
  waterSource: WaterSource;
  waterSourceOther?: string;
  toiletFacility: ToiletFacility;
  backgroundGardening: GardeningOption[];
  backgroundOther?: string;
  pets: PetOption[];
  petOther?: string;
  floodProne: boolean;
  floodMonitoringChannel: FloodMonitoringChannel;
  solarLampPostNearby: boolean;
  hasCctv: boolean;
};

export type HealthNutritionSection = {
  mealsPerDay: number;
  signsOfMalnutrition: boolean;
  weeklyFoodBudget: number;
  foodsUsuallyBought: string;
  childSnackFoods: string;
  foodStorage: FoodStorageOption[];
  foodStorageOther?: string;
  facilityUsageMoments: FacilityUsageMoment[];
  facilityUsageOther?: string;
  firstConsultedContacts: ConsultedContact[];
  firstConsultedOther?: string;
  unmetMedicalNeed: boolean;
  unmetMedicalReasons: UnmetMedicalReason[];
  unmetMedicalReasonOther?: string;
  accessToHealthcare: boolean;
  hasHealthInsurance: boolean;
  illnessInHousehold: boolean;
  illnessDetails?: string;
  pregnantPresent: boolean;
  pregnancyAge?: string;
  prenatalSupervision: boolean;
  prenatalSupervisor?: string;
  recentBirth: boolean;
  deliveryAttendants: DeliveryAttendant[];
  deliveryAttendantOther?: string;
  deliveryLocation?: DeliveryLocation;
  babyVaccinationDetails?: string;
  sleepHours: number;
  sleepHoursOther?: string;
  sleepDisruptors: SleepDisruptor[];
  sleepDisruptorOther?: string;
};

export type EducationLivelihoodSection = {
  schoolAgeChildrenEnrolled: boolean;
  nonEnrollmentReasons: NonEnrollmentReason[];
  nonEnrollmentReasonOther?: string;
  mainSourceOfIncome: string;
  incomeSufficient: boolean;
  governmentAssistance: GovernmentAssistanceOption[];
  governmentAssistanceOther?: string;
};

export type SocialParticipationSection = {
  inCommunityOrganization: boolean;
  communityOrganizationDetails?: string;
};

export type VulnerabilitySection = {
  seniorPresent: boolean;
  pwdPresent: boolean;
  pwdDetails?: string;
  transportationModes: TransportationMode[];
  homeDevices: HomeDeviceOption[];
  homeDeviceOther?: string;
  finalObservation: string;
};

export type ConsentSection = {
  intervieweeName?: string;
  intervieweeSignaturePresent: boolean;
  interviewerName: string;
  interviewerSignaturePresent: boolean;
  designation: string;
  affiliation?: string;
  dateAccomplished: string;
  privacyNoticeAccepted: boolean;
  certificationAccepted: boolean;
};

export type ProfileReview = {
  id: string;
  state: ReviewState;
  reviewedById?: string;
  reviewedByName?: string;
  reviewNotes?: string;
  returnReason?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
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
  review?: ProfileReview;
  rawSnapshot: Record<string, unknown>;
};

export type ProfileVersionSummary = {
  id: string;
  version: number;
  status: ProfileStatus;
  collectedAt: string;
  submittedAt?: string;
  review?: ProfileReview;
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
  profileHistory: ProfileVersionSummary[];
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

export type ImportBatchRecord = {
  id: string;
  fileName: string;
  status: string;
  rowCount: number;
  sourceType: string;
  createdAt: string;
  createdByName: string;
  organizationName: string;
  errorSummary?: Record<string, unknown>;
};

export type AuditLogEntry = {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  createdAt: string;
  actorName: string;
  metadata?: Record<string, unknown>;
};

export const HOUSEHOLD_MASTER_HEADERS = [
  "household_id",
  "organization_name",
  "barangay",
  "purok",
  "head_of_household",
  "address",
  "head_civil_status",
  "head_civil_status_other",
  "head_sex",
  "contact_number",
  "educational_background",
  "last_grade_completed",
  "sector_tags",
  "sector_other",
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
  "water_source_other",
  "toilet_facility",
  "background_gardening",
  "background_other",
  "pets",
  "pet_other",
  "flood_prone",
  "flood_monitoring_channel",
  "solar_lamp_post_nearby",
  "has_cctv",
  "meals_per_day",
  "signs_of_malnutrition",
  "weekly_food_budget",
  "foods_usually_bought",
  "child_snack_foods",
  "food_storage",
  "food_storage_other",
  "facility_usage_moments",
  "facility_usage_other",
  "first_consulted_contacts",
  "first_consulted_other",
  "unmet_medical_need",
  "unmet_medical_reasons",
  "unmet_medical_reason_other",
  "access_to_healthcare",
  "has_health_insurance",
  "illness_in_household",
  "illness_details",
  "pregnant_present",
  "pregnancy_age",
  "prenatal_supervision",
  "prenatal_supervisor",
  "recent_birth",
  "delivery_attendants",
  "delivery_attendant_other",
  "delivery_location",
  "baby_vaccination_details",
  "sleep_hours",
  "sleep_hours_other",
  "sleep_disruptors",
  "sleep_disruptor_other",
  "school_age_children_enrolled",
  "non_enrollment_reasons",
  "non_enrollment_reason_other",
  "main_source_of_income",
  "income_sufficient",
  "government_assistance",
  "government_assistance_other",
  "in_community_organization",
  "community_organization_details",
  "senior_present",
  "pwd_present",
  "pwd_details",
  "transportation_modes",
  "home_devices",
  "home_device_other",
  "final_observation",
  "interviewee_name",
  "interviewee_signature_present",
  "interviewer_name",
  "interviewer_signature_present",
  "designation",
  "affiliation",
  "privacy_notice_accepted",
  "certification_accepted",
  "date_accomplished",
] as const;

export const DEMO_ROLE_COPY: Record<UserRole, string> = {
  ADMIN: "Full operational control and audit visibility.",
  PROGRAM_MANAGER: "Sees household detail, queues, and partner performance.",
  PARTNER_ENCODER: "Can create and maintain assigned submissions.",
  ANALYST: "Aggregate insights with household PII masked.",
};
