import type {
  AssistanceType,
  BasicHouseholdSection,
  ConsentSection,
  DemoUser,
  EducationLivelihoodSection,
  GovernmentAssistanceOption,
  HealthNutritionSection,
  HouseholdMember,
  HouseholdProfile,
  HouseholdRecord,
  HousingSanitationSection,
  Organization,
  ProfileStatus,
  SocialParticipationSection,
  VulnerabilitySection,
} from "@/lib/domain";

const today = "2026-03-25";
const seedStartDate = new Date(Date.UTC(2026, 0, 5));

export const organizations: Organization[] = [
  {
    id: "org-pcce",
    name: "Paraya Center for Community Engagement",
    barangays: ["San Isidro", "Sta. Maria"],
  },
  {
    id: "org-dyci",
    name: "DYCI Community Field Team",
    barangays: ["San Isidro", "Sta. Maria"],
  },
];

export const demoUsers: DemoUser[] = [
  {
    id: "usr-admin",
    name: "Ari Mendoza",
    email: "admin@paraya.local",
    password: "admin123",
    role: "ADMIN",
    organizationId: "org-pcce",
    organizationName: "Paraya Center for Community Engagement",
  },
  {
    id: "usr-manager",
    name: "Lia de la Cruz",
    email: "manager@paraya.local",
    password: "manager123",
    role: "PROGRAM_MANAGER",
    organizationId: "org-pcce",
    organizationName: "Paraya Center for Community Engagement",
  },
  {
    id: "usr-encoder",
    name: "Marco Santos",
    email: "encoder@dyci.local",
    password: "encoder123",
    role: "PARTNER_ENCODER",
    organizationId: "org-dyci",
    organizationName: "DYCI Community Field Team",
  },
  {
    id: "usr-analyst",
    name: "Tessa Ong",
    email: "analyst@paraya.local",
    password: "analyst123",
    role: "ANALYST",
    organizationId: "org-pcce",
    organizationName: "Paraya Center for Community Engagement",
  },
];

const headSeeds = [
  { first: "Nestor", last: "Santos", sex: "MALE" },
  { first: "Luzviminda", last: "Reyes", sex: "FEMALE" },
  { first: "Joel", last: "Garcia", sex: "MALE" },
  { first: "Maricel", last: "Torres", sex: "FEMALE" },
  { first: "Rogelio", last: "Aquino", sex: "MALE" },
  { first: "Cristina", last: "Dela Cruz", sex: "FEMALE" },
  { first: "Ernesto", last: "Fernandez", sex: "MALE" },
  { first: "Sheryl", last: "Navarro", sex: "FEMALE" },
  { first: "Marvin", last: "Bautista", sex: "MALE" },
  { first: "Jenny", last: "Cruz", sex: "FEMALE" },
  { first: "Alfredo", last: "Villanueva", sex: "MALE" },
  { first: "Rosalie", last: "Soriano", sex: "FEMALE" },
  { first: "Noel", last: "Mendoza", sex: "MALE" },
  { first: "Yvette", last: "Pascual", sex: "FEMALE" },
  { first: "Ramil", last: "Castro", sex: "MALE" },
  { first: "Elsa", last: "Samonte", sex: "FEMALE" },
  { first: "Bernardo", last: "Tolentino", sex: "MALE" },
  { first: "Mylene", last: "Ramos", sex: "FEMALE" },
  { first: "Ricky", last: "Lopez", sex: "MALE" },
  { first: "Analyn", last: "Mercado", sex: "FEMALE" },
  { first: "Dante", last: "Peralta", sex: "MALE" },
  { first: "Cherry", last: "Valdez", sex: "FEMALE" },
  { first: "Vicente", last: "Delos Santos", sex: "MALE" },
  { first: "Hazel", last: "Sarmiento", sex: "FEMALE" },
  { first: "Jun", last: "Marquez", sex: "MALE" },
  { first: "Rica", last: "Manalo", sex: "FEMALE" },
  { first: "Eduardo", last: "Molina", sex: "MALE" },
  { first: "Grace", last: "Bernardo", sex: "FEMALE" },
  { first: "Ramon", last: "Evangelista", sex: "MALE" },
  { first: "Liza", last: "David", sex: "FEMALE" },
  { first: "Gerardo", last: "Tamayo", sex: "MALE" },
  { first: "Mara", last: "Vergara", sex: "FEMALE" },
  { first: "Carlos", last: "Natividad", sex: "MALE" },
  { first: "Joanne", last: "Gonzales", sex: "FEMALE" },
  { first: "Antonio", last: "Magsino", sex: "MALE" },
  { first: "Belinda", last: "Rosales", sex: "FEMALE" },
] as const satisfies readonly {
  first: string;
  last: string;
  sex: HouseholdMember["sex"];
}[];

const spouseNames = [
  "Marites",
  "Junjie",
  "Cecilia",
  "Michael",
  "Rowena",
  "Danilo",
  "Joan",
  "Rodel",
  "Leah",
  "Arman",
  "Nerissa",
  "Oscar",
];

const childNames = [
  "Aira",
  "Paolo",
  "Mika",
  "Joshua",
  "Kaye",
  "Nathan",
  "Chelsea",
  "Jomar",
  "Bianca",
  "Lester",
  "Faith",
  "Renz",
];

const seniorNames = [
  "Felisa",
  "Gregorio",
  "Milagros",
  "Teodoro",
  "Pacita",
  "Domingo",
];

const pwdNames = ["Aaron", "Jessa", "Mark", "Rica Mae", "Paolo Jr."];

const streetNames = [
  "Acacia Lane",
  "Mabini Extension",
  "Riverside Drive",
  "Sampaguita Street",
  "Kalinisan Road",
  "Pag-asa Alley",
  "Bayanihan Street",
  "Maligaya Corner",
  "Ipil Avenue",
  "Santol Road",
  "Harmony Street",
  "Justice Lane",
];

const draftIndices = new Set([0, 4, 8, 11, 15, 18, 22, 27, 31]);
const underReviewIndices = new Set([2, 6, 10, 14, 17, 20, 24, 28, 32, 35]);

const unmetMedicalNeedIndices = new Set([0, 3, 5, 9, 14, 18, 24, 32]);
const outOfSchoolIndices = new Set([2, 6, 12, 21, 27, 33]);
const lowIncomeIndices = new Set([0, 1, 4, 6, 9, 14, 20, 27, 33]);
const floodProneIndices = new Set([3, 5, 10, 12, 18, 23, 29, 35]);
const seniorIndices = new Set([7, 11, 15, 19, 26, 34]);
const pwdIndices = new Set([4, 13, 22, 28, 32]);
const pregnantIndices = new Set([1, 14, 25, 30]);
const recentBirthIndices = new Set([6, 16, 27]);
const malnutritionIndices = new Set([0, 9, 14, 20, 27]);
const weakAlertIndices = new Set([5, 18, 35]);
const noPrenatalIndices = new Set([14, 30]);
const signatureGapIndices = new Set([0, 4, 8, 18]);
const missingContactIndices = new Set([0, 18, 25, 31]);
const incompleteRosterIndices = new Set([0, 8, 18, 31]);

const sectorOtherIndices = new Set([7, 23, 34]);
const civilStatusOtherIndices = new Set([4, 20, 31]);
const waterOtherIndices = new Set([10, 22]);
const backgroundOtherIndices = new Set([2, 15]);
const petOtherIndices = new Set([6, 29]);
const foodStorageOtherIndices = new Set([1, 18]);
const facilityUsageOtherIndices = new Set([25, 30]);
const consultedOtherIndices = new Set([3, 24]);
const unmetReasonOtherIndices = new Set([9, 32]);
const nonEnrollmentOtherIndices = new Set([21]);
const governmentOtherIndices = new Set([11, 26, 35]);
const homeDeviceOtherIndices = new Set([13, 28]);
const sleepOtherIndices = new Set([5, 16, 27]);
const deliveryAttendantOtherIndices = new Set([16]);

const duplicateAddresses = new Map<number, string>([
  [5, "Block 8 Riverside Drive, Purok 2"],
  [19, "Block 8 Riverside Drive, Purok 2"],
  [12, "14 Sampaguita Street, Purok 4"],
  [30, "14 Sampaguita Street, Purok 4"],
]);

type HouseholdFlags = {
  lowIncome: boolean;
  unmetMedicalNeed: boolean;
  outOfSchool: boolean;
  floodProne: boolean;
  seniorPresent: boolean;
  pwdPresent: boolean;
  pregnantPresent: boolean;
  recentBirth: boolean;
  signsOfMalnutrition: boolean;
  weakFloodAlerts: boolean;
  missingContact: boolean;
  incompleteRoster: boolean;
  signatureGap: boolean;
};

function dateOffset(days: number) {
  const date = new Date(seedStartDate);
  date.setUTCDate(seedStartDate.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function addDays(value: string, days: number) {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function pick<T>(items: readonly T[], index: number) {
  return items[index % items.length];
}

function unique<T>(items: (T | undefined)[]) {
  return [...new Set(items.filter(Boolean) as T[])];
}

function profileStatusForIndex(index: number): ProfileStatus {
  if (draftIndices.has(index)) {
    return "DRAFT";
  }

  if (underReviewIndices.has(index)) {
    return "UNDER_REVIEW";
  }

  return "SUBMITTED";
}

function flagsForIndex(index: number): HouseholdFlags {
  return {
    lowIncome: lowIncomeIndices.has(index),
    unmetMedicalNeed: unmetMedicalNeedIndices.has(index),
    outOfSchool: outOfSchoolIndices.has(index),
    floodProne: floodProneIndices.has(index),
    seniorPresent: seniorIndices.has(index),
    pwdPresent: pwdIndices.has(index),
    pregnantPresent: pregnantIndices.has(index),
    recentBirth: recentBirthIndices.has(index),
    signsOfMalnutrition: malnutritionIndices.has(index),
    weakFloodAlerts: weakAlertIndices.has(index),
    missingContact: missingContactIndices.has(index),
    incompleteRoster: incompleteRosterIndices.has(index),
    signatureGap: signatureGapIndices.has(index),
  };
}

function buildAddress(index: number, barangay: string) {
  const duplicate = duplicateAddresses.get(index);

  if (duplicate) {
    return `${duplicate}, ${barangay}`;
  }

  return `${20 + index} ${pick(streetNames, index)}, Purok ${(index % 6) + 1}, ${barangay}`;
}

function monthlyHouseholdIncome(index: number, flags: HouseholdFlags) {
  return flags.lowIncome ? 3600 + (index % 4) * 350 : 9200 + (index % 6) * 850;
}

function member(
  id: string,
  fullName: string,
  sex: HouseholdMember["sex"],
  age: number,
  relationshipToHead: string,
  civilStatus: string,
  educationalAttainment: string,
  occupation: string,
  monthlyIncome: number,
): HouseholdMember {
  return {
    id,
    fullName,
    sex,
    age,
    relationshipToHead,
    civilStatus,
    educationalAttainment,
    occupation,
    monthlyIncome,
  };
}

function buildMembers(
  householdId: string,
  head: (typeof headSeeds)[number],
  index: number,
  flags: HouseholdFlags,
  basicHousehold: BasicHouseholdSection,
  educationLivelihood: EducationLivelihoodSection,
) {
  const headName = `${head.first} ${head.last}`;
  const spouseSex: HouseholdMember["sex"] = head.sex === "MALE" ? "FEMALE" : "MALE";
  const spouseName = `${pick(spouseNames, index)} ${head.last}`;
  const childName = `${pick(childNames, index)} ${head.last}`;
  const members: HouseholdMember[] = [
    member(
      `${householdId}-M1`,
      headName,
      head.sex,
      27 + (index % 18),
      "Head",
      basicHousehold.civilStatus === "MARRIED" ? "Married" : "Single",
      basicHousehold.educationalBackground,
      educationLivelihood.mainSourceOfIncome,
      monthlyHouseholdIncome(index, flags),
    ),
  ];

  if (!flags.incompleteRoster) {
    members.push(
      member(
        `${householdId}-M2`,
        spouseName,
        spouseSex,
        25 + (index % 15),
        "Spouse",
        "Married",
        index % 3 === 0 ? "High school graduate" : "College level",
        flags.lowIncome ? "Laundry service" : "Store attendant",
        flags.lowIncome ? 1800 : 4200,
      ),
    );

    members.push(
      member(
        `${householdId}-M3`,
        childName,
        index % 2 === 0 ? "FEMALE" : "MALE",
        flags.outOfSchool ? 12 : 9 + (index % 4),
        "Child",
        "Single",
        flags.outOfSchool ? "Grade 5" : "Elementary level",
        flags.outOfSchool ? "Helps with vending" : "Student",
        0,
      ),
    );
  }

  if (flags.seniorPresent) {
    members.push(
      member(
        `${householdId}-M4`,
        `${pick(seniorNames, index)} ${head.last}`,
        index % 2 === 0 ? "FEMALE" : "MALE",
        66 + (index % 8),
        "Parent",
        "Widowed",
        "Elementary level",
        "Retired",
        0,
      ),
    );
  }

  if (flags.pwdPresent) {
    members.push(
      member(
        `${householdId}-M5`,
        `${pick(pwdNames, index)} ${head.last}`,
        index % 2 === 0 ? "MALE" : "FEMALE",
        17 + (index % 11),
        "Child",
        "Single",
        "Junior high school",
        "At home",
        0,
      ),
    );
  }

  if (flags.recentBirth) {
    members.push(
      member(
        `${householdId}-M6`,
        `Baby ${head.last}`,
        index % 2 === 0 ? "FEMALE" : "MALE",
        0,
        "Child",
        "Single",
        "Not applicable",
        "Infant",
        0,
      ),
    );
  }

  if (!flags.incompleteRoster && index % 7 === 0) {
    members.push(
      member(
        `${householdId}-M7`,
        `${pick(childNames, index + 3)} ${head.last}`,
        index % 2 === 0 ? "MALE" : "FEMALE",
        5,
        "Child",
        "Single",
        "Pre-school",
        "Child",
        0,
      ),
    );
  }

  return members;
}

function buildBasicHousehold(
  head: (typeof headSeeds)[number],
  index: number,
  barangay: string,
  flags: HouseholdFlags,
): BasicHouseholdSection {
  const sectorTags = unique<BasicHouseholdSection["sectorTags"][number]>([
    flags.lowIncome || flags.floodProne ? "URBAN_POOR" : undefined,
    index % 8 === 0 ? "MIGRANTS" : undefined,
    index % 11 === 0 ? "INDIGENOUS_PEOPLES" : undefined,
    sectorOtherIndices.has(index) ? "OTHER" : undefined,
  ]);

  const civilStatus = civilStatusOtherIndices.has(index)
    ? "OTHER"
    : head.sex === "FEMALE" && index % 5 === 0
      ? "SINGLE"
      : "MARRIED";

  return {
    headOfHousehold: `${head.first} ${head.last}`,
    address: buildAddress(index, barangay),
    civilStatus,
    civilStatusOther: civilStatus === "OTHER" ? "Separated, living with relatives" : "",
    sex: head.sex,
    contactNumber: flags.missingContact ? "" : `0917${String(3200000 + index * 171).padStart(7, "0")}`,
    educationalBackground:
      index % 4 === 0 ? "High school graduate" : index % 3 === 0 ? "High school level" : "College level",
    lastGradeCompleted:
      index % 4 === 0 ? "Grade 10" : index % 3 === 0 ? "Grade 8" : "2nd year college",
    sectorTags: sectorTags.length > 0 ? sectorTags : ["URBAN_POOR"],
    sectorOther: sectorOtherIndices.has(index) ? "Informal settlers by river embankment" : "",
  };
}

function buildHousing(index: number, flags: HouseholdFlags): HousingSanitationSection {
  return {
    houseType: flags.lowIncome ? (index % 2 === 0 ? "RENTED" : "SHARED") : "OWNED",
    hasElectricity: index % 13 !== 0,
    hasInternet: index % 3 !== 1,
    wasteDisposal:
      flags.lowIncome && index % 2 === 0
        ? "OPEN_DUMPING"
        : index % 5 === 0
          ? "BURNED"
          : "MUNICIPAL_SERVICE",
    waterSource: waterOtherIndices.has(index)
      ? "RIVER_OR_OTHER"
      : index % 4 === 0
        ? "DELIVERED"
        : index % 3 === 0
          ? "WELL"
          : "PIPED",
    waterSourceOther: waterOtherIndices.has(index) ? "Shared spring line from adjacent sitio" : "",
    toiletFacility: flags.lowIncome && index % 2 === 1 ? "SHARED" : "OWNED",
    backgroundGardening: unique<HousingSanitationSection["backgroundGardening"][number]>([
      flags.lowIncome ? "VEGETABLES" : undefined,
      index % 6 === 0 ? "FRUIT_BEARING" : undefined,
      index % 7 === 0 ? "HERBAL" : undefined,
      backgroundOtherIndices.has(index) ? "OTHER" : undefined,
    ]),
    backgroundOther: backgroundOtherIndices.has(index) ? "Small mushroom rack beside the kitchen" : "",
    pets: unique<HousingSanitationSection["pets"][number]>([
      index % 3 === 0 ? "DOG" : undefined,
      index % 4 === 0 ? "CAT" : undefined,
      petOtherIndices.has(index) ? "OTHER" : undefined,
    ]),
    petOther: petOtherIndices.has(index) ? "Native duck" : "",
    floodProne: flags.floodProne,
    floodMonitoringChannel: flags.floodProne
      ? flags.weakFloodAlerts
        ? "NONE"
        : index % 2 === 0
          ? "SMS_SOCIAL_MEDIA"
          : "PUBLIC_ADDRESS_SYSTEM"
      : "NONE",
    solarLampPostNearby: flags.floodProne || index % 3 === 0,
    hasCctv: index % 9 === 0,
  };
}

function buildHealth(index: number, flags: HouseholdFlags): HealthNutritionSection {
  const foodStorage = unique<HealthNutritionSection["foodStorage"][number]>([
    flags.lowIncome ? "TABLE_WITH_COVER" : "REFRIGERATOR",
    flags.lowIncome ? "BASKET" : undefined,
    foodStorageOtherIndices.has(index) ? "OTHER" : undefined,
  ]);

  const facilityUsageMoments = unique<HealthNutritionSection["facilityUsageMoments"][number]>([
    "ONLY_IF_SICK",
    flags.pregnantPresent ? "PREGNANT_ABOUT_TO_DELIVER" : undefined,
    index % 2 === 0 ? "CHILD_IMMUNIZATION" : undefined,
    facilityUsageOtherIndices.has(index) ? "OTHER" : undefined,
  ]);

  const firstConsultedContacts = unique<HealthNutritionSection["firstConsultedContacts"][number]>([
    flags.unmetMedicalNeed ? "ALBOLARYO" : "RURAL_HEALTH_DOCTOR",
    flags.pregnantPresent ? "MIDWIFE" : undefined,
    consultedOtherIndices.has(index) ? "OTHER" : undefined,
  ]);

  const unmetMedicalReasons = flags.unmetMedicalNeed
    ? unique<HealthNutritionSection["unmetMedicalReasons"][number]>([
        flags.lowIncome ? "FINANCIAL" : "DISTANCE",
        index % 3 === 0 ? "WORKING" : undefined,
        unmetReasonOtherIndices.has(index) ? "OTHER" : undefined,
      ])
    : [];

  const sleepDisruptors = unique<HealthNutritionSection["sleepDisruptors"][number]>([
    flags.lowIncome || flags.unmetMedicalNeed ? "STRESS_OVERTHINKING" : undefined,
    flags.floodProne ? "UNCOMFORTABLE" : undefined,
    index % 6 === 0 ? "WORK" : undefined,
    sleepOtherIndices.has(index) ? "OTHER" : undefined,
  ]);

  return {
    mealsPerDay: flags.lowIncome || flags.signsOfMalnutrition ? 2 : 3,
    signsOfMalnutrition: flags.signsOfMalnutrition,
    weeklyFoodBudget: flags.lowIncome ? 1480 + (index % 4) * 110 : 2680 + (index % 5) * 170,
    foodsUsuallyBought: flags.lowIncome ? "Rice, instant noodles, canned sardines, eggs" : "Rice, fish, vegetables, eggs, chicken",
    childSnackFoods: flags.lowIncome ? "Biscuits and powdered juice" : "Bread, bananas, and milk",
    foodStorage,
    foodStorageOther: foodStorageOtherIndices.has(index) ? "Clay cooler box" : "",
    facilityUsageMoments,
    facilityUsageOther: facilityUsageOtherIndices.has(index) ? "For wound dressing after river work" : "",
    firstConsultedContacts,
    firstConsultedOther: consultedOtherIndices.has(index) ? "Volunteer wellness coach" : "",
    unmetMedicalNeed: flags.unmetMedicalNeed,
    unmetMedicalReasons,
    unmetMedicalReasonOther: unmetReasonOtherIndices.has(index) ? "Waiting for a companion to travel" : "",
    accessToHealthcare: !flags.unmetMedicalNeed && !flags.floodProne,
    hasHealthInsurance: !flags.lowIncome && index % 5 !== 0,
    illnessInHousehold: flags.unmetMedicalNeed || flags.recentBirth || index % 6 === 0,
    illnessDetails:
      flags.unmetMedicalNeed
        ? "Recurring fever and cough were not medically assessed."
        : flags.recentBirth
          ? "Mother and baby are still in post-partum monitoring."
          : index % 6 === 0
            ? "Hypertension maintenance was interrupted this month."
            : "",
    pregnantPresent: flags.pregnantPresent,
    pregnancyAge: flags.pregnantPresent ? `${5 + (index % 4)} months` : "",
    prenatalSupervision: flags.pregnantPresent && !noPrenatalIndices.has(index),
    prenatalSupervisor:
      flags.pregnantPresent && !noPrenatalIndices.has(index) ? "Barangay midwife" : "",
    recentBirth: flags.recentBirth,
    deliveryAttendants: flags.recentBirth
      ? unique([
          index % 2 === 0 ? "MIDWIFE" : "DOCTOR",
          deliveryAttendantOtherIndices.has(index) ? "OTHER" : undefined,
        ])
      : [],
    deliveryAttendantOther: deliveryAttendantOtherIndices.has(index) ? "Accredited hilot assisted before transport" : "",
    deliveryLocation: flags.recentBirth
      ? index % 2 === 0
        ? "LYING_IN"
        : "HOSPITAL"
      : undefined,
    babyVaccinationDetails: flags.recentBirth
      ? index % 2 === 0
        ? "BCG and HepB documented."
        : "Initial vaccines delayed pending check-up."
      : "",
    sleepHours: flags.unmetMedicalNeed || flags.lowIncome ? 5 : 7,
    sleepHoursOther: "",
    sleepDisruptors,
    sleepDisruptorOther: sleepOtherIndices.has(index) ? "Noise from late-night loading area" : "",
  };
}

function buildEducation(index: number, flags: HouseholdFlags): EducationLivelihoodSection {
  const governmentAssistance: EducationLivelihoodSection["governmentAssistance"] = flags.lowIncome
    ? unique<GovernmentAssistanceOption>([
        index % 2 === 0 ? "4Ps" : "SAP",
        governmentOtherIndices.has(index) ? "OTHER" : undefined,
      ])
    : governmentOtherIndices.has(index)
      ? ["OTHER"]
      : ["NONE"];

  return {
    schoolAgeChildrenEnrolled: !flags.outOfSchool,
    nonEnrollmentReasons: flags.outOfSchool
      ? unique<EducationLivelihoodSection["nonEnrollmentReasons"][number]>([
          flags.lowIncome ? "FINANCIAL" : "WORKING",
          nonEnrollmentOtherIndices.has(index) ? "OTHER" : undefined,
        ])
      : [],
    nonEnrollmentReasonOther: nonEnrollmentOtherIndices.has(index) ? "Waiting for transfer papers after relocation" : "",
    mainSourceOfIncome: flags.lowIncome
      ? index % 2 === 0
        ? "Daily wage construction labor"
        : "Seasonal farm work"
      : index % 3 === 0
        ? "Tricycle driving"
        : index % 3 === 1
          ? "Sari-sari store"
          : "Laundry and tailoring",
    incomeSufficient: !flags.lowIncome,
    governmentAssistance,
    governmentAssistanceOther: governmentOtherIndices.has(index) ? "Church-based grocery subsidy" : "",
  };
}

function buildSocial(index: number): SocialParticipationSection {
  return {
    inCommunityOrganization: index % 4 !== 0,
    communityOrganizationDetails:
      index % 4 !== 0 ? pick(["Parents' association", "Women's savings circle", "Fisherfolk group", "Neighborhood watch"], index) : "",
  };
}

function buildVulnerability(index: number, flags: HouseholdFlags): VulnerabilitySection {
  const homeDevices = unique<VulnerabilitySection["homeDevices"][number]>([
    "SMARTPHONE",
    index % 4 === 0 ? "TABLET_IPAD" : undefined,
    index % 6 === 0 ? "DESKTOP_COMPUTER" : undefined,
    homeDeviceOtherIndices.has(index) ? "OTHER" : undefined,
  ]);

  const notes = [
    flags.unmetMedicalNeed ? "medical follow-up pending" : undefined,
    flags.outOfSchool ? "school reintegration needed" : undefined,
    flags.lowIncome ? "income gap affects food and transport" : undefined,
    flags.floodProne ? "flood exposure remains active" : undefined,
    flags.signatureGap ? "paperwork still incomplete" : undefined,
  ].filter(Boolean);

  return {
    seniorPresent: flags.seniorPresent,
    pwdPresent: flags.pwdPresent,
    pwdDetails: flags.pwdPresent ? "Mobility impairment requiring support during travel" : "",
    transportationModes: unique<VulnerabilitySection["transportationModes"][number]>([
      flags.lowIncome ? "WALKING" : undefined,
      index % 2 === 0 ? "TRICYCLE" : "PUBLIC_TRANSIT",
      index % 5 === 0 ? "MOTORCYCLE" : undefined,
      index % 7 === 0 ? "BICYCLE" : undefined,
    ]),
    homeDevices,
    homeDeviceOther: homeDeviceOtherIndices.has(index) ? "Shared radio handset" : "",
    finalObservation: `Household remains ${flags.lowIncome ? "economically stretched" : "operationally stable"} in ${index < 18 ? "San Isidro" : "Sta. Maria"}; ${notes.length > 0 ? notes.join(", ") : "routine monitoring can continue"}.`,
  };
}

function buildConsent(
  index: number,
  headName: string,
  interviewerName: string,
  affiliation: string,
  collectedAt: string,
  flags: HouseholdFlags,
): ConsentSection {
  const intervieweeSignaturePresent = !(flags.signatureGap && index % 2 === 0);
  const interviewerSignaturePresent = !(flags.signatureGap && index % 2 === 1);

  return {
    intervieweeName: headName,
    intervieweeSignaturePresent,
    interviewerName,
    interviewerSignaturePresent,
    designation: interviewerName === "Marco Santos" ? "Field encoder" : "Program supervisor",
    affiliation,
    dateAccomplished: collectedAt,
    privacyNoticeAccepted: !flags.signatureGap || index === 8,
    certificationAccepted: !flags.signatureGap || index === 4,
  };
}

function buildAssistanceRecords(
  householdId: string,
  index: number,
  collectedAt: string,
  governmentAssistance: GovernmentAssistanceOption[],
  flags: HouseholdFlags,
) {
  const records: HouseholdRecord["assistanceRecords"] = [];
  const pushRecord = (type: AssistanceType, description: string, source: string, offset: number) => {
    records.push({
      id: `${householdId}-A${records.length + 1}`,
      type,
      description,
      source,
      grantedAt: addDays(collectedAt, offset),
    });
  };

  if (governmentAssistance.includes("4Ps")) {
    pushRecord("4Ps", "Regular 4Ps household cash support", "DSWD", -18);
  }

  if (governmentAssistance.includes("SAP")) {
    pushRecord("SAP", "Emergency SAP subsidy released through barangay desk", "LGU", -14);
  }

  if (flags.unmetMedicalNeed && index % 2 === 0) {
    pushRecord("MEDICAL", "Medical transport voucher issued after triage", "RHU", -4);
  }

  if ((flags.lowIncome || flags.signsOfMalnutrition) && records.length < 2) {
    pushRecord("FOOD", "Family food pack and fortified rice support", "Barangay relief", -2);
  }

  if (governmentAssistance.includes("OTHER") && records.length < 2) {
    pushRecord("OTHER", "Community pantry grocery credits", "Faith network", -8);
  }

  return records;
}

function buildReferrals(
  householdId: string,
  index: number,
  flags: HouseholdFlags,
  status: ProfileStatus,
) {
  const referrals: HouseholdRecord["referrals"] = [];
  const owner = index % 2 === 0 ? "Lia de la Cruz" : "Marco Santos";
  const pushReferral = (
    title: string,
    state: HouseholdRecord["referrals"][number]["status"],
    dueDate: string,
    note: string,
  ) => {
    referrals.push({
      id: `${householdId}-R${referrals.length + 1}`,
      title,
      owner,
      status: state,
      dueDate,
      note,
    });
  };

  if (flags.unmetMedicalNeed) {
    pushReferral(
      "Medical assessment",
      status === "UNDER_REVIEW" ? "OPEN" : "IN_PROGRESS",
      addDays(today, index % 2 === 0 ? -1 : 2),
      "Coordinate RHU visit and confirm consultation completion.",
    );
  }

  if (flags.outOfSchool) {
    pushReferral(
      "Education reintegration",
      "OPEN",
      addDays(today, 3),
      "Validate transfer papers and reconnect the child to school enrollment.",
    );
  }

  if (status === "UNDER_REVIEW" && referrals.length === 0) {
    pushReferral(
      "Program review",
      "OPEN",
      addDays(today, 1),
      "Review household package and assign the next intervention owner.",
    );
  }

  return referrals;
}

function buildFollowUps(
  householdId: string,
  index: number,
  flags: HouseholdFlags,
  status: ProfileStatus,
) {
  const followUps: HouseholdRecord["followUps"] = [];
  const owner = index % 2 === 0 ? "Lia de la Cruz" : "Marco Santos";
  const pushFollowUp = (
    state: HouseholdRecord["followUps"][number]["status"],
    scheduledAt: string,
    note: string,
  ) => {
    followUps.push({
      id: `${householdId}-F${followUps.length + 1}`,
      scheduledAt,
      status: state,
      owner,
      note,
    });
  };

  if (status === "DRAFT") {
    pushFollowUp("DUE", addDays(today, 2), "Complete missing signatures and verify contact information.");
  }

  if (flags.unmetMedicalNeed || flags.outOfSchool) {
    pushFollowUp(
      status === "UNDER_REVIEW" ? "OVERDUE" : "DUE",
      addDays(today, status === "UNDER_REVIEW" ? -3 : 4),
      flags.unmetMedicalNeed
        ? "Confirm whether the household accessed formal care."
        : "Confirm school return plan with guardian.",
    );
  }

  if (status === "SUBMITTED" && !flags.unmetMedicalNeed && followUps.length === 0) {
    pushFollowUp("DONE", addDays(today, -6), "Initial verification completed at barangay desk.");
  }

  return followUps;
}

function buildHouseholdRecord(index: number): HouseholdRecord {
  const head = headSeeds[index];
  const householdId = `HH-${String(index + 1).padStart(3, "0")}`;
  const profileId = `PROF-${String(index + 1).padStart(3, "0")}`;
  const barangay = index < 18 ? "San Isidro" : "Sta. Maria";
  const purok = `Purok ${(index % 6) + 1}`;
  const organization = index % 2 === 0 ? organizations[0] : organizations[1];
  const assignedEncoderId = organization.id === "org-pcce" ? "usr-manager" : "usr-encoder";
  const assignedEncoderName = organization.id === "org-pcce" ? "Lia de la Cruz" : "Marco Santos";
  const collectedAt = dateOffset(index * 2);
  const status = profileStatusForIndex(index);
  const submittedAt = status === "DRAFT" ? undefined : addDays(collectedAt, 2);
  const updatedAt = addDays(collectedAt, status === "DRAFT" ? 3 : status === "UNDER_REVIEW" ? 11 : 7);
  const flags = flagsForIndex(index);

  const basicHousehold = buildBasicHousehold(head, index, barangay, flags);
  const educationLivelihood = buildEducation(index, flags);
  const housingSanitation = buildHousing(index, flags);
  const healthNutrition = buildHealth(index, flags);
  const socialParticipation = buildSocial(index);
  const vulnerability = buildVulnerability(index, flags);
  const members = buildMembers(
    householdId,
    head,
    index,
    flags,
    basicHousehold,
    educationLivelihood,
  );
  const consent = buildConsent(
    index,
    basicHousehold.headOfHousehold,
    assignedEncoderName,
    organization.name,
    collectedAt,
    flags,
  );

  const profile: HouseholdProfile = {
    id: profileId,
    version: 1,
    status,
    collectedAt,
    submittedAt,
    basicHousehold,
    members,
    housingSanitation,
    healthNutrition,
    educationLivelihood,
    socialParticipation,
    vulnerability,
    consent,
    rawSnapshot: {
      householdId,
      profileId,
      capturedOn: collectedAt,
      basicHousehold,
      members,
      housingSanitation,
      healthNutrition,
      educationLivelihood,
      socialParticipation,
      vulnerability,
      consent,
    },
  };

  return {
    id: householdId,
    barangay,
    purok,
    organizationId: organization.id,
    organizationName: organization.name,
    assignedEncoderId,
    assignedEncoderName,
    createdAt: collectedAt,
    updatedAt,
    lastContactAt: addDays(updatedAt, status === "DRAFT" ? 1 : 4),
    profile,
    profileHistory: [
      {
        id: profile.id,
        version: profile.version,
        status: profile.status,
        collectedAt: profile.collectedAt,
        submittedAt: profile.submittedAt,
        review: profile.review,
      },
    ],
    assistanceRecords: buildAssistanceRecords(
      householdId,
      index,
      collectedAt,
      educationLivelihood.governmentAssistance,
      flags,
    ),
    referrals: buildReferrals(householdId, index, flags, status),
    followUps: buildFollowUps(householdId, index, flags, status),
  };
}

export const households: HouseholdRecord[] = Array.from({ length: 36 }, (_, index) =>
  buildHouseholdRecord(index),
);

export function getHouseholdRecordById(id: string) {
  return households.find((item) => item.id === id);
}
