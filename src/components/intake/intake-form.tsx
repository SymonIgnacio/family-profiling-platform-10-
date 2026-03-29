"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useState, useTransition } from "react";

import { SectionCard } from "@/components/section-card";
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
  PET_OPTIONS,
  SECTOR_TAGS,
  SLEEP_DISRUPTOR_OPTIONS,
  TOILET_FACILITIES,
  TRANSPORTATION_MODE_OPTIONS,
  UNMET_MEDICAL_REASON_OPTIONS,
  WASTE_DISPOSAL_OPTIONS,
  WATER_SOURCES,
  type BasicHouseholdSection,
  type ConsentSection,
  type EducationLivelihoodSection,
  type HealthNutritionSection,
  type HouseholdMember,
  type HousingSanitationSection,
  type SocialParticipationSection,
  type VulnerabilitySection,
} from "@/lib/domain";
import { intakeSchema } from "@/lib/validation";

type IntakeDraft = {
  status: "DRAFT" | "SUBMITTED";
  savedAt: string;
  basicHousehold: BasicHouseholdSection;
  members: HouseholdMember[];
  housingSanitation: HousingSanitationSection;
  healthNutrition: HealthNutritionSection;
  educationLivelihood: EducationLivelihoodSection;
  socialParticipation: SocialParticipationSection;
  vulnerability: VulnerabilitySection;
  consent: ConsentSection;
};

type Option<T extends string> = {
  value: T;
  label: string;
};

const storageKey = "family-profiling-intake-draft";

type IntakeFormProps = {
  initialDraft?: IntakeDraft;
  profileId?: string;
};

const sectorOptions: Option<(typeof SECTOR_TAGS)[number]>[] = [
  { value: "INDIGENOUS_PEOPLES", label: "Indigenous Peoples" },
  { value: "URBAN_POOR", label: "Urban Poor" },
  { value: "MIGRANTS", label: "Migrants" },
  { value: "OTHER", label: "Other" },
];

const civilStatusOptions: Option<(typeof HEAD_CIVIL_STATUSES)[number]>[] = [
  { value: "SINGLE", label: "Single" },
  { value: "MARRIED", label: "Married" },
  { value: "OTHER", label: "Other" },
  { value: "UNKNOWN", label: "Unknown" },
];

const houseTypeOptions: Option<(typeof HOUSE_TYPES)[number]>[] = [
  { value: "OWNED", label: "Owned" },
  { value: "RENTED", label: "Rented" },
  { value: "SHARED", label: "Shared" },
];

const wasteDisposalOptions: Option<(typeof WASTE_DISPOSAL_OPTIONS)[number]>[] = [
  { value: "MUNICIPAL_SERVICE", label: "Municipal Service" },
  { value: "BURNED", label: "Burned" },
  { value: "OPEN_DUMPING", label: "Open Dumping" },
];

const waterSourceOptions: Option<(typeof WATER_SOURCES)[number]>[] = [
  { value: "PIPED", label: "Piped" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "WELL", label: "Well" },
  { value: "RIVER_OR_OTHER", label: "River / Other" },
];

const toiletFacilityOptions: Option<(typeof TOILET_FACILITIES)[number]>[] = [
  { value: "OWNED", label: "Owned" },
  { value: "SHARED", label: "Shared" },
];

const gardeningOptions: Option<(typeof GARDENING_OPTIONS)[number]>[] = [
  { value: "FRUIT_BEARING", label: "Fruit bearing" },
  { value: "VEGETABLES", label: "Vegetables" },
  { value: "HERBAL", label: "Herbal" },
  { value: "OTHER", label: "Other" },
];

const petOptions: Option<(typeof PET_OPTIONS)[number]>[] = [
  { value: "DOG", label: "Dog" },
  { value: "CAT", label: "Cat" },
  { value: "OTHER", label: "Other" },
];

const floodMonitoringOptions: Option<(typeof FLOOD_MONITORING_OPTIONS)[number]>[] = [
  { value: "SMS_SOCIAL_MEDIA", label: "Yes, via SMS / Social Media" },
  { value: "PUBLIC_ADDRESS_SYSTEM", label: "Yes, via Public Address System" },
  { value: "NONE", label: "No" },
];

const foodStorageOptions: Option<(typeof FOOD_STORAGE_OPTIONS)[number]>[] = [
  { value: "REFRIGERATOR", label: "Refrigerator" },
  { value: "TABLE_WITH_COVER", label: "Table with cover" },
  { value: "BASKET", label: "Basket" },
  { value: "OTHER", label: "Other" },
];

const facilityUsageOptions: Option<(typeof FACILITY_USAGE_OPTIONS)[number]>[] = [
  { value: "ONLY_IF_SICK", label: "Only if there is a sick family member" },
  {
    value: "PREGNANT_ABOUT_TO_DELIVER",
    label: "When there is a pregnant woman about to deliver",
  },
  { value: "CHILD_IMMUNIZATION", label: "When a child needs immunization" },
  { value: "OTHER", label: "Other" },
];

const consultedContactOptions: Option<(typeof CONSULTED_CONTACT_OPTIONS)[number]>[] = [
  { value: "RURAL_HEALTH_DOCTOR", label: "Rural health doctor" },
  { value: "ALBOLARYO", label: "Albolaryo" },
  { value: "NURSE", label: "Nurse" },
  { value: "OTHER", label: "Other" },
  { value: "SPIRITISTA", label: "Spiritista" },
  { value: "PRIVATE_DOCTOR", label: "Private doctor" },
  { value: "MIDWIFE", label: "Midwife" },
];

const unmetMedicalReasonOptions: Option<(typeof UNMET_MEDICAL_REASON_OPTIONS)[number]>[] = [
  { value: "FINANCIAL", label: "Financial" },
  { value: "DISTANCE", label: "Distance" },
  { value: "HEALTH", label: "Health" },
  { value: "WORKING", label: "Working" },
  { value: "OTHER", label: "Other" },
];

const deliveryAttendantOptions: Option<(typeof DELIVERY_ATTENDANT_OPTIONS)[number]>[] = [
  { value: "DOCTOR", label: "Doctor" },
  { value: "MIDWIFE", label: "Midwife" },
  { value: "OTHER", label: "Other" },
];

const deliveryLocationOptions: Option<(typeof DELIVERY_LOCATION_OPTIONS)[number]>[] = [
  { value: "AT_HOME", label: "At home" },
  { value: "LYING_IN", label: "At the lying in" },
  { value: "HOSPITAL", label: "At the hospital" },
];

const sleepDisruptorOptions: Option<(typeof SLEEP_DISRUPTOR_OPTIONS)[number]>[] = [
  { value: "STRESS_OVERTHINKING", label: "Stress / overthinking" },
  { value: "UNCOMFORTABLE", label: "Uncomfortable" },
  { value: "WORK", label: "Work" },
  { value: "OTHER", label: "Other" },
];

const governmentAssistanceOptions: Option<
  (typeof GOVERNMENT_ASSISTANCE_OPTIONS)[number]
>[] = [
  { value: "4Ps", label: "4Ps" },
  { value: "SAP", label: "SAP" },
  { value: "OTHER", label: "Other" },
  { value: "NONE", label: "None" },
];

const transportationModeOptions: Option<
  (typeof TRANSPORTATION_MODE_OPTIONS)[number]
>[] = [
  { value: "MOTORCYCLE", label: "Motorcycle" },
  { value: "TRICYCLE", label: "Tricycle" },
  { value: "BICYCLE", label: "Bicycle" },
  { value: "CAR", label: "Car" },
  { value: "PUBLIC_TRANSIT", label: "Public Transit" },
  { value: "WALKING", label: "Walking" },
];

const homeDeviceOptions: Option<(typeof HOME_DEVICE_OPTIONS)[number]>[] = [
  { value: "SMARTPHONE", label: "Smartphone" },
  { value: "DESKTOP_COMPUTER", label: "Desktop Computer" },
  { value: "TABLET_IPAD", label: "Tablet / iPad" },
  { value: "SMART_SPEAKER", label: "Smart Speaker" },
  { value: "OTHER", label: "Other" },
];

function createBlankMember(): HouseholdMember {
  return {
    id: crypto.randomUUID(),
    fullName: "",
    sex: "UNSPECIFIED",
    age: 0,
    relationshipToHead: "",
    civilStatus: "",
    educationalAttainment: "",
    occupation: "",
    monthlyIncome: 0,
  };
}

function createBlankDraft(): IntakeDraft {
  return {
    status: "DRAFT",
    savedAt: "",
    basicHousehold: {
      headOfHousehold: "",
      address: "",
      civilStatus: "UNKNOWN",
      civilStatusOther: "",
      sex: "UNSPECIFIED",
      contactNumber: "",
      educationalBackground: "",
      lastGradeCompleted: "",
      sectorTags: [],
      sectorOther: "",
    },
    members: [createBlankMember()],
    housingSanitation: {
      houseType: "OWNED",
      hasElectricity: true,
      hasInternet: false,
      wasteDisposal: "MUNICIPAL_SERVICE",
      waterSource: "PIPED",
      waterSourceOther: "",
      toiletFacility: "OWNED",
      backgroundGardening: [],
      backgroundOther: "",
      pets: [],
      petOther: "",
      floodProne: false,
      floodMonitoringChannel: "NONE",
      solarLampPostNearby: false,
      hasCctv: false,
    },
    healthNutrition: {
      mealsPerDay: 3,
      signsOfMalnutrition: false,
      weeklyFoodBudget: 0,
      foodsUsuallyBought: "",
      childSnackFoods: "",
      foodStorage: [],
      foodStorageOther: "",
      facilityUsageMoments: [],
      facilityUsageOther: "",
      firstConsultedContacts: [],
      firstConsultedOther: "",
      unmetMedicalNeed: false,
      unmetMedicalReasons: [],
      unmetMedicalReasonOther: "",
      accessToHealthcare: true,
      hasHealthInsurance: false,
      illnessInHousehold: false,
      illnessDetails: "",
      pregnantPresent: false,
      pregnancyAge: "",
      prenatalSupervision: false,
      prenatalSupervisor: "",
      recentBirth: false,
      deliveryAttendants: [],
      deliveryAttendantOther: "",
      deliveryLocation: undefined,
      babyVaccinationDetails: "",
      sleepHours: 8,
      sleepHoursOther: "",
      sleepDisruptors: [],
      sleepDisruptorOther: "",
    },
    educationLivelihood: {
      schoolAgeChildrenEnrolled: true,
      nonEnrollmentReasons: [],
      nonEnrollmentReasonOther: "",
      mainSourceOfIncome: "",
      incomeSufficient: false,
      governmentAssistance: ["NONE"],
      governmentAssistanceOther: "",
    },
    socialParticipation: {
      inCommunityOrganization: false,
      communityOrganizationDetails: "",
    },
    vulnerability: {
      seniorPresent: false,
      pwdPresent: false,
      pwdDetails: "",
      transportationModes: [],
      homeDevices: [],
      homeDeviceOther: "",
      finalObservation: "",
    },
    consent: {
      intervieweeName: "",
      intervieweeSignaturePresent: false,
      interviewerName: "",
      interviewerSignaturePresent: false,
      designation: "",
      affiliation: "",
      dateAccomplished: new Date().toISOString().slice(0, 10),
      privacyNoticeAccepted: false,
      certificationAccepted: false,
    },
  };
}

function loadInitialDraft(initialDraft?: IntakeDraft, scopedStorageKey = storageKey) {
  if (typeof window === "undefined") {
    return initialDraft ?? createBlankDraft();
  }

  const saved = window.localStorage.getItem(scopedStorageKey);

  if (!saved) {
    return initialDraft ?? createBlankDraft();
  }

  try {
    return JSON.parse(saved) as IntakeDraft;
  } catch {
    return initialDraft ?? createBlankDraft();
  }
}

function toggleArrayValue<T extends string>(values: T[], value: T) {
  return values.includes(value)
    ? values.filter((entry) => entry !== value)
    : [...values, value];
}

export function IntakeForm({ initialDraft, profileId }: IntakeFormProps) {
  const router = useRouter();
  const draftStorageKey = profileId ? `${storageKey}:${profileId}` : storageKey;
  const [draft, setDraft] = useState<IntakeDraft>(() =>
    loadInitialDraft(initialDraft, draftStorageKey),
  );
  const [feedback, setFeedback] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    window.localStorage.setItem(draftStorageKey, JSON.stringify(draft));
  }, [draft, draftStorageKey]);

  function patchDraft(updater: (current: IntakeDraft) => IntakeDraft) {
    setDraft((current) => ({
      ...updater(current),
      savedAt: new Date().toLocaleTimeString(),
    }));
  }

  function updateMember(
    id: string,
    field: keyof HouseholdMember,
    value: string | number | HouseholdMember["sex"],
  ) {
    patchDraft((current) => ({
      ...current,
      members: current.members.map((member) =>
        member.id === id ? { ...member, [field]: value } : member,
      ),
    }));
  }

  function addMember() {
    patchDraft((current) => ({
      ...current,
      members: [...current.members, createBlankMember()],
    }));
  }

  function removeMember(id: string) {
    patchDraft((current) => ({
      ...current,
      members: current.members.filter((member) => member.id !== id),
    }));
  }

  const sectionStates = [
    {
      label: "Household",
      complete:
        Boolean(draft.basicHousehold.headOfHousehold) &&
        Boolean(draft.basicHousehold.address) &&
        Boolean(draft.basicHousehold.educationalBackground) &&
        Boolean(draft.basicHousehold.lastGradeCompleted),
    },
    {
      label: "Roster",
      complete:
        draft.members.length > 0 &&
        draft.members.every(
          (member) =>
            member.fullName &&
            member.relationshipToHead &&
            member.civilStatus &&
            member.educationalAttainment &&
            member.occupation,
        ),
    },
    {
      label: "Housing",
      complete:
        draft.housingSanitation.backgroundGardening.length > 0 ||
        draft.housingSanitation.pets.length >= 0,
    },
    {
      label: "Health",
      complete:
        Boolean(draft.healthNutrition.foodsUsuallyBought) &&
        draft.healthNutrition.foodStorage.length > 0 &&
        draft.healthNutrition.facilityUsageMoments.length > 0 &&
        draft.healthNutrition.firstConsultedContacts.length > 0,
    },
    {
      label: "Livelihood",
      complete:
        Boolean(draft.educationLivelihood.mainSourceOfIncome) &&
        draft.educationLivelihood.governmentAssistance.length > 0,
    },
    {
      label: "Consent",
      complete:
        draft.consent.privacyNoticeAccepted &&
        draft.consent.certificationAccepted &&
        draft.consent.intervieweeSignaturePresent &&
        draft.consent.interviewerSignaturePresent,
    },
  ];

  const completion = Math.round(
    (sectionStates.filter((section) => section.complete).length / sectionStates.length) * 100,
  );

  function submitDraft() {
    const payload = {
      ...draft,
      status: "SUBMITTED" as const,
    };
    const validation = intakeSchema.safeParse(payload);

    if (!validation.success) {
      const issue = validation.error.issues[0];
      setFeedback(issue?.message ?? "Complete the missing fields before submitting.");
      return;
    }

    startTransition(() => {
      void (async () => {
        const response = await fetch(profileId ? `/api/profiles/${profileId}/submit` : "/api/intake/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(validation.data),
        });
        const payload = (await response.json()) as {
          householdId?: string;
          message?: string;
        };

        if (!response.ok || !payload.householdId) {
          setFeedback(payload.message ?? "Submission failed. Try again.");
          return;
        }

        window.localStorage.removeItem(draftStorageKey);
        setDraft(createBlankDraft());
        setFeedback(profileId ? "Correction draft submitted. Redirecting to household 360..." : "Profile submitted. Redirecting to household 360...");
        router.push(`/households/${payload.householdId}`);
        router.refresh();
      })();
    });
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="surface-panel rounded-[26px] p-6">
          <p className="font-display text-xs uppercase tracking-[0.28em] text-[var(--muted)]">
            {profileId ? "Correction draft" : "Draft state"}
          </p>
          <h3 className="mt-3 font-display text-3xl font-semibold">
            {profileId ? "Returned profile correction" : "Full PDF-aligned intake"}
          </h3>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
            This flow now mirrors the Family Profiling Form section by section, including
            every specify field, signature checkpoint, and household roster row.
          </p>

          <div className="mt-6 rounded-[22px] bg-white/70 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--muted)]">Completion</span>
              <span className="font-semibold text-[var(--foreground)]">{completion}%</span>
            </div>
            <div className="mt-3 h-3 rounded-full bg-[rgba(31,31,29,0.08)]">
              <div
                className="h-3 rounded-full bg-[var(--accent)]"
                style={{ width: `${completion}%` }}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {sectionStates.map((section) => (
                <span
                  key={section.label}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    section.complete
                      ? "bg-[rgba(29,123,114,0.16)] text-[var(--accent-strong)]"
                      : "bg-[rgba(31,31,29,0.08)] text-[var(--muted)]"
                  }`}
                >
                  {section.label}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 space-y-2 text-sm text-[var(--muted)]">
            <p>Status: {draft.status === "DRAFT" ? "Draft" : "Submitted"}</p>
            <p>Last autosave: {draft.savedAt || "Waiting for changes"}</p>
            <p>Data is saved locally until the final submission passes validation.</p>
          </div>
        </div>

        <SectionCard
          title="Basic household information"
          eyebrow="Page 1"
          description="Capture the head of household details exactly as asked in the form before moving into the demographics table."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Head of household">
              <input
                value={draft.basicHousehold.headOfHousehold}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    basicHousehold: {
                      ...current.basicHousehold,
                      headOfHousehold: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
            <Field label="Contact number">
              <input
                value={draft.basicHousehold.contactNumber}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    basicHousehold: {
                      ...current.basicHousehold,
                      contactNumber: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          </div>

          <Field label="Address" className="mt-4">
            <input
              value={draft.basicHousehold.address}
              onChange={(event) =>
                patchDraft((current) => ({
                  ...current,
                  basicHousehold: {
                    ...current.basicHousehold,
                    address: event.target.value,
                  },
                }))
              }
              className="input-field"
            />
          </Field>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Field label="Educational background">
              <input
                value={draft.basicHousehold.educationalBackground}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    basicHousehold: {
                      ...current.basicHousehold,
                      educationalBackground: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
            <Field label="Last grade / year level completed">
              <input
                value={draft.basicHousehold.lastGradeCompleted}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    basicHousehold: {
                      ...current.basicHousehold,
                      lastGradeCompleted: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <SingleChoiceField
              label="Civil status"
              value={draft.basicHousehold.civilStatus}
              options={civilStatusOptions}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  basicHousehold: {
                    ...current.basicHousehold,
                    civilStatus: value,
                  },
                }))
              }
            />
            <SingleChoiceField
              label="Sex"
              value={draft.basicHousehold.sex}
              options={[
                { value: "MALE", label: "Male" },
                { value: "FEMALE", label: "Female" },
                { value: "UNSPECIFIED", label: "Unspecified" },
              ]}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  basicHousehold: {
                    ...current.basicHousehold,
                    sex: value,
                  },
                }))
              }
            />
          </div>

          {draft.basicHousehold.civilStatus === "OTHER" ? (
            <Field label="Civil status other" className="mt-4">
              <input
                value={draft.basicHousehold.civilStatusOther ?? ""}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    basicHousehold: {
                      ...current.basicHousehold,
                      civilStatusOther: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          ) : null}

          <CheckboxGroup
            className="mt-4"
            label="Is your family part of any sector?"
            options={sectorOptions}
            values={draft.basicHousehold.sectorTags}
            onToggle={(value) =>
              patchDraft((current) => ({
                ...current,
                basicHousehold: {
                  ...current.basicHousehold,
                  sectorTags: toggleArrayValue(current.basicHousehold.sectorTags, value),
                },
              }))
            }
          />

          {draft.basicHousehold.sectorTags.includes("OTHER") ? (
            <Field label="Sector other" className="mt-4">
              <input
                value={draft.basicHousehold.sectorOther ?? ""}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    basicHousehold: {
                      ...current.basicHousehold,
                      sectorOther: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          ) : null}
        </SectionCard>
      </div>

      <SectionCard
        title="Demographics"
        eyebrow="Member roster"
        description="The PDF demographics table is modeled row by row so each member preserves sex, age, relationship, civil status, schooling, occupation, and income."
      >
        <div className="space-y-4">
          {draft.members.map((member, index) => (
            <div
              key={member.id}
              className="rounded-[24px] border border-[rgba(31,31,29,0.08)] bg-white/70 p-4"
            >
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                <Field label={`Member ${index + 1} full name`}>
                  <input
                    value={member.fullName}
                    onChange={(event) => updateMember(member.id, "fullName", event.target.value)}
                    className="input-field"
                  />
                </Field>
                <SingleChoiceField
                  label="Sex"
                  value={member.sex}
                  options={[
                    { value: "MALE", label: "Male" },
                    { value: "FEMALE", label: "Female" },
                    { value: "UNSPECIFIED", label: "Unspecified" },
                  ]}
                  onChange={(value) => updateMember(member.id, "sex", value)}
                />
                <Field label="Age">
                  <input
                    type="number"
                    value={member.age}
                    onChange={(event) => updateMember(member.id, "age", Number(event.target.value))}
                    className="input-field"
                  />
                </Field>
                <Field label="Relationship to head">
                  <input
                    value={member.relationshipToHead}
                    onChange={(event) =>
                      updateMember(member.id, "relationshipToHead", event.target.value)
                    }
                    className="input-field"
                  />
                </Field>
                <Field label="Civil status">
                  <input
                    value={member.civilStatus}
                    onChange={(event) => updateMember(member.id, "civilStatus", event.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="Educational attainment">
                  <input
                    value={member.educationalAttainment}
                    onChange={(event) =>
                      updateMember(member.id, "educationalAttainment", event.target.value)
                    }
                    className="input-field"
                  />
                </Field>
                <Field label="Occupation">
                  <input
                    value={member.occupation}
                    onChange={(event) => updateMember(member.id, "occupation", event.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="Monthly income">
                  <input
                    type="number"
                    value={member.monthlyIncome}
                    onChange={(event) =>
                      updateMember(member.id, "monthlyIncome", Number(event.target.value))
                    }
                    className="input-field"
                  />
                </Field>
              </div>

              <button
                type="button"
                onClick={() => removeMember(member.id)}
                className="mt-4 inline-flex h-11 items-center justify-center rounded-2xl bg-[rgba(180,79,37,0.08)] px-4 text-[var(--alert)]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={addMember}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-medium text-[var(--foreground)]"
          >
            <Plus className="h-4 w-4" />
            Add household member
          </button>
        </div>
      </SectionCard>

      <div className="grid gap-5 xl:grid-cols-2">
        <SectionCard
          title="Housing information and environment sanitation"
          eyebrow="Page 2"
          description="These fields match the exact household environment and flood-readiness questions from the paper form."
        >
          <SingleChoiceField
            label="Type of house"
            value={draft.housingSanitation.houseType}
            options={houseTypeOptions}
            onChange={(value) =>
              patchDraft((current) => ({
                ...current,
                housingSanitation: { ...current.housingSanitation, houseType: value },
              }))
            }
          />
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <BooleanChoice
              label="Access to electricity"
              value={draft.housingSanitation.hasElectricity}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  housingSanitation: {
                    ...current.housingSanitation,
                    hasElectricity: value,
                  },
                }))
              }
            />
            <BooleanChoice
              label="Access to internet"
              value={draft.housingSanitation.hasInternet}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  housingSanitation: { ...current.housingSanitation, hasInternet: value },
                }))
              }
            />
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <SingleChoiceField
              label="Waste disposal"
              value={draft.housingSanitation.wasteDisposal}
              options={wasteDisposalOptions}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  housingSanitation: {
                    ...current.housingSanitation,
                    wasteDisposal: value,
                  },
                }))
              }
            />
            <SingleChoiceField
              label="Source of water"
              value={draft.housingSanitation.waterSource}
              options={waterSourceOptions}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  housingSanitation: { ...current.housingSanitation, waterSource: value },
                }))
              }
            />
          </div>

          {draft.housingSanitation.waterSource === "RIVER_OR_OTHER" ? (
            <Field label="Water source other" className="mt-4">
              <input
                value={draft.housingSanitation.waterSourceOther ?? ""}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    housingSanitation: {
                      ...current.housingSanitation,
                      waterSourceOther: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          ) : null}

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <SingleChoiceField
              label="Toilet facilities"
              value={draft.housingSanitation.toiletFacility}
              options={toiletFacilityOptions}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  housingSanitation: {
                    ...current.housingSanitation,
                    toiletFacility: value,
                  },
                }))
              }
            />
            <SingleChoiceField
              label="Flood monitoring updates"
              value={draft.housingSanitation.floodMonitoringChannel}
              options={floodMonitoringOptions}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  housingSanitation: {
                    ...current.housingSanitation,
                    floodMonitoringChannel: value,
                  },
                }))
              }
            />
          </div>

          <CheckboxGroup
            className="mt-4"
            label="Background gardening"
            options={gardeningOptions}
            values={draft.housingSanitation.backgroundGardening}
            onToggle={(value) =>
              patchDraft((current) => ({
                ...current,
                housingSanitation: {
                  ...current.housingSanitation,
                  backgroundGardening: toggleArrayValue(
                    current.housingSanitation.backgroundGardening,
                    value,
                  ),
                },
              }))
            }
          />
          {draft.housingSanitation.backgroundGardening.includes("OTHER") ? (
            <Field label="Background gardening other" className="mt-4">
              <input
                value={draft.housingSanitation.backgroundOther ?? ""}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    housingSanitation: {
                      ...current.housingSanitation,
                      backgroundOther: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          ) : null}

          <CheckboxGroup
            className="mt-4"
            label="Pets"
            options={petOptions}
            values={draft.housingSanitation.pets}
            onToggle={(value) =>
              patchDraft((current) => ({
                ...current,
                housingSanitation: {
                  ...current.housingSanitation,
                  pets: toggleArrayValue(current.housingSanitation.pets, value),
                },
              }))
            }
          />
          {draft.housingSanitation.pets.includes("OTHER") ? (
            <Field label="Pet other" className="mt-4">
              <input
                value={draft.housingSanitation.petOther ?? ""}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    housingSanitation: {
                      ...current.housingSanitation,
                      petOther: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          ) : null}

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <BooleanChoice
              label="Area prone to flooding?"
              value={draft.housingSanitation.floodProne}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  housingSanitation: { ...current.housingSanitation, floodProne: value },
                }))
              }
            />
            <BooleanChoice
              label="Solar lamp post near residence?"
              value={draft.housingSanitation.solarLampPostNearby}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  housingSanitation: {
                    ...current.housingSanitation,
                    solarLampPostNearby: value,
                  },
                }))
              }
            />
            <BooleanChoice
              label="CCTV installed?"
              value={draft.housingSanitation.hasCctv}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  housingSanitation: { ...current.housingSanitation, hasCctv: value },
                }))
              }
            />
          </div>
        </SectionCard>

        <SectionCard
          title="Health beliefs and nutrition"
          eyebrow="Pages 2-3"
          description="This section carries the full food, care-seeking, pregnancy, birth, sleep, and unmet-medical-need capture from the paper form."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Average meals per day">
              <input
                type="number"
                value={draft.healthNutrition.mealsPerDay}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    healthNutrition: {
                      ...current.healthNutrition,
                      mealsPerDay: Number(event.target.value),
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
            <Field label="Approximate weekly budget for food">
              <input
                type="number"
                value={draft.healthNutrition.weeklyFoodBudget}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    healthNutrition: {
                      ...current.healthNutrition,
                      weeklyFoodBudget: Number(event.target.value),
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <BooleanChoice
              label="Signs of malnutrition?"
              value={draft.healthNutrition.signsOfMalnutrition}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  healthNutrition: {
                    ...current.healthNutrition,
                    signsOfMalnutrition: value,
                  },
                }))
              }
            />
            <BooleanChoice
              label="Needed medical help but did not consult?"
              value={draft.healthNutrition.unmetMedicalNeed}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  healthNutrition: {
                    ...current.healthNutrition,
                    unmetMedicalNeed: value,
                    unmetMedicalReasons: value
                      ? current.healthNutrition.unmetMedicalReasons
                      : [],
                  },
                }))
              }
            />
          </div>

          <Field label="Food usually bought, prepared, and eaten" className="mt-4">
            <textarea
              value={draft.healthNutrition.foodsUsuallyBought}
              onChange={(event) =>
                patchDraft((current) => ({
                  ...current,
                  healthNutrition: {
                    ...current.healthNutrition,
                    foodsUsuallyBought: event.target.value,
                  },
                }))
              }
              rows={3}
              className="input-field"
            />
          </Field>
          <Field label="Foods usually given to children for snacks" className="mt-4">
            <textarea
              value={draft.healthNutrition.childSnackFoods}
              onChange={(event) =>
                patchDraft((current) => ({
                  ...current,
                  healthNutrition: {
                    ...current.healthNutrition,
                    childSnackFoods: event.target.value,
                  },
                }))
              }
              rows={3}
              className="input-field"
            />
          </Field>

          <CheckboxGroup
            className="mt-4"
            label="Storage of food"
            options={foodStorageOptions}
            values={draft.healthNutrition.foodStorage}
            onToggle={(value) =>
              patchDraft((current) => ({
                ...current,
                healthNutrition: {
                  ...current.healthNutrition,
                  foodStorage: toggleArrayValue(current.healthNutrition.foodStorage, value),
                },
              }))
            }
          />
          {draft.healthNutrition.foodStorage.includes("OTHER") ? (
            <Field label="Food storage other" className="mt-4">
              <input
                value={draft.healthNutrition.foodStorageOther ?? ""}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    healthNutrition: {
                      ...current.healthNutrition,
                      foodStorageOther: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          ) : null}

          <CheckboxGroup
            className="mt-4"
            label="When is a hospital or health center used?"
            options={facilityUsageOptions}
            values={draft.healthNutrition.facilityUsageMoments}
            onToggle={(value) =>
              patchDraft((current) => ({
                ...current,
                healthNutrition: {
                  ...current.healthNutrition,
                  facilityUsageMoments: toggleArrayValue(
                    current.healthNutrition.facilityUsageMoments,
                    value,
                  ),
                },
              }))
            }
          />
          {draft.healthNutrition.facilityUsageMoments.includes("OTHER") ? (
            <Field label="Facility usage other" className="mt-4">
              <input
                value={draft.healthNutrition.facilityUsageOther ?? ""}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    healthNutrition: {
                      ...current.healthNutrition,
                      facilityUsageOther: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          ) : null}

          <CheckboxGroup
            className="mt-4"
            label="First person consulted in times of illness"
            options={consultedContactOptions}
            values={draft.healthNutrition.firstConsultedContacts}
            onToggle={(value) =>
              patchDraft((current) => ({
                ...current,
                healthNutrition: {
                  ...current.healthNutrition,
                  firstConsultedContacts: toggleArrayValue(
                    current.healthNutrition.firstConsultedContacts,
                    value,
                  ),
                },
              }))
            }
          />
          {draft.healthNutrition.firstConsultedContacts.includes("OTHER") ? (
            <Field label="First consulted other" className="mt-4">
              <input
                value={draft.healthNutrition.firstConsultedOther ?? ""}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    healthNutrition: {
                      ...current.healthNutrition,
                      firstConsultedOther: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          ) : null}

          {draft.healthNutrition.unmetMedicalNeed ? (
            <>
              <CheckboxGroup
                className="mt-4"
                label="If yes, what was the reason?"
                options={unmetMedicalReasonOptions}
                values={draft.healthNutrition.unmetMedicalReasons}
                onToggle={(value) =>
                  patchDraft((current) => ({
                    ...current,
                    healthNutrition: {
                      ...current.healthNutrition,
                      unmetMedicalReasons: toggleArrayValue(
                        current.healthNutrition.unmetMedicalReasons,
                        value,
                      ),
                    },
                  }))
                }
              />
              {draft.healthNutrition.unmetMedicalReasons.includes("OTHER") ? (
                <Field label="Unmet medical reason other" className="mt-4">
                  <input
                    value={draft.healthNutrition.unmetMedicalReasonOther ?? ""}
                    onChange={(event) =>
                      patchDraft((current) => ({
                        ...current,
                        healthNutrition: {
                          ...current.healthNutrition,
                          unmetMedicalReasonOther: event.target.value,
                        },
                      }))
                    }
                    className="input-field"
                  />
                </Field>
              ) : null}
            </>
          ) : null}

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <BooleanChoice
              label="Access to healthcare for all members"
              value={draft.healthNutrition.accessToHealthcare}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  healthNutrition: {
                    ...current.healthNutrition,
                    accessToHealthcare: value,
                  },
                }))
              }
            />
            <BooleanChoice
              label="Health insurance coverage"
              value={draft.healthNutrition.hasHealthInsurance}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  healthNutrition: {
                    ...current.healthNutrition,
                    hasHealthInsurance: value,
                  },
                }))
              }
            />
            <BooleanChoice
              label="Illness in the household"
              value={draft.healthNutrition.illnessInHousehold}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  healthNutrition: {
                    ...current.healthNutrition,
                    illnessInHousehold: value,
                  },
                }))
              }
            />
            <BooleanChoice
              label="Presently pregnant in the household"
              value={draft.healthNutrition.pregnantPresent}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  healthNutrition: {
                    ...current.healthNutrition,
                    pregnantPresent: value,
                  },
                }))
              }
            />
          </div>

          {draft.healthNutrition.illnessInHousehold ? (
            <Field label="Illness details" className="mt-4">
              <input
                value={draft.healthNutrition.illnessDetails ?? ""}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    healthNutrition: {
                      ...current.healthNutrition,
                      illnessDetails: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          ) : null}

          {draft.healthNutrition.pregnantPresent ? (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Field label="Age of pregnancy">
                <input
                  value={draft.healthNutrition.pregnancyAge ?? ""}
                  onChange={(event) =>
                    patchDraft((current) => ({
                      ...current,
                      healthNutrition: {
                        ...current.healthNutrition,
                        pregnancyAge: event.target.value,
                      },
                    }))
                  }
                  className="input-field"
                />
              </Field>
              <BooleanChoice
                label="Prenatal supervision"
                value={draft.healthNutrition.prenatalSupervision}
                onChange={(value) =>
                  patchDraft((current) => ({
                    ...current,
                    healthNutrition: {
                      ...current.healthNutrition,
                      prenatalSupervision: value,
                    },
                  }))
                }
              />
              {draft.healthNutrition.prenatalSupervision ? (
                <Field label="If yes, to whom and where?">
                  <input
                    value={draft.healthNutrition.prenatalSupervisor ?? ""}
                    onChange={(event) =>
                      patchDraft((current) => ({
                        ...current,
                        healthNutrition: {
                          ...current.healthNutrition,
                          prenatalSupervisor: event.target.value,
                        },
                      }))
                    }
                    className="input-field"
                  />
                </Field>
              ) : null}
            </div>
          ) : null}

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <BooleanChoice
              label="Anyone who just gave birth? (last 3 months)"
              value={draft.healthNutrition.recentBirth}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  healthNutrition: { ...current.healthNutrition, recentBirth: value },
                }))
              }
            />
            <Field label="Number of hours of sleep every night">
              <input
                type="number"
                value={draft.healthNutrition.sleepHours}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    healthNutrition: {
                      ...current.healthNutrition,
                      sleepHours: Number(event.target.value),
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          </div>

          {![2, 4, 8].includes(draft.healthNutrition.sleepHours) ? (
            <Field label="Sleep hours other" className="mt-4">
              <input
                value={draft.healthNutrition.sleepHoursOther ?? ""}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    healthNutrition: {
                      ...current.healthNutrition,
                      sleepHoursOther: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          ) : null}

          {draft.healthNutrition.recentBirth ? (
            <>
              <CheckboxGroup
                className="mt-4"
                label="Who attended the delivery?"
                options={deliveryAttendantOptions}
                values={draft.healthNutrition.deliveryAttendants}
                onToggle={(value) =>
                  patchDraft((current) => ({
                    ...current,
                    healthNutrition: {
                      ...current.healthNutrition,
                      deliveryAttendants: toggleArrayValue(
                        current.healthNutrition.deliveryAttendants,
                        value,
                      ),
                    },
                  }))
                }
              />
              {draft.healthNutrition.deliveryAttendants.includes("OTHER") ? (
                <Field label="Delivery attendant other" className="mt-4">
                  <input
                    value={draft.healthNutrition.deliveryAttendantOther ?? ""}
                    onChange={(event) =>
                      patchDraft((current) => ({
                        ...current,
                        healthNutrition: {
                          ...current.healthNutrition,
                          deliveryAttendantOther: event.target.value,
                        },
                      }))
                    }
                    className="input-field"
                  />
                </Field>
              ) : null}
              <SingleChoiceField
                label="Where was the baby delivered?"
                value={draft.healthNutrition.deliveryLocation}
                options={deliveryLocationOptions}
                onChange={(value) =>
                  patchDraft((current) => ({
                    ...current,
                    healthNutrition: {
                      ...current.healthNutrition,
                      deliveryLocation: value,
                    },
                  }))
                }
                className="mt-4"
              />
              <Field label="Vaccination for the baby has? Specify" className="mt-4">
                <input
                  value={draft.healthNutrition.babyVaccinationDetails ?? ""}
                  onChange={(event) =>
                    patchDraft((current) => ({
                      ...current,
                      healthNutrition: {
                        ...current.healthNutrition,
                        babyVaccinationDetails: event.target.value,
                      },
                    }))
                  }
                  className="input-field"
                />
              </Field>
            </>
          ) : null}

          <CheckboxGroup
            className="mt-4"
            label="Reasons for not sleeping well"
            options={sleepDisruptorOptions}
            values={draft.healthNutrition.sleepDisruptors}
            onToggle={(value) =>
              patchDraft((current) => ({
                ...current,
                healthNutrition: {
                  ...current.healthNutrition,
                  sleepDisruptors: toggleArrayValue(
                    current.healthNutrition.sleepDisruptors,
                    value,
                  ),
                },
              }))
            }
          />
          {draft.healthNutrition.sleepDisruptors.includes("OTHER") ? (
            <Field label="Sleep disruptor other" className="mt-4">
              <input
                value={draft.healthNutrition.sleepDisruptorOther ?? ""}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    healthNutrition: {
                      ...current.healthNutrition,
                      sleepDisruptorOther: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          ) : null}
        </SectionCard>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <SectionCard
          title="Education, livelihood, and social participation"
          eyebrow="Page 3"
          description="School enrollment, income sufficiency, government assistance, and community participation are kept as their own decision-making block."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <BooleanChoice
              label="All school-age children currently enrolled?"
              value={draft.educationLivelihood.schoolAgeChildrenEnrolled}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  educationLivelihood: {
                    ...current.educationLivelihood,
                    schoolAgeChildrenEnrolled: value,
                    nonEnrollmentReasons: value
                      ? []
                      : current.educationLivelihood.nonEnrollmentReasons,
                  },
                }))
              }
            />
            <BooleanChoice
              label="Income sufficient for monthly needs?"
              value={draft.educationLivelihood.incomeSufficient}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  educationLivelihood: {
                    ...current.educationLivelihood,
                    incomeSufficient: value,
                  },
                }))
              }
            />
          </div>

          {!draft.educationLivelihood.schoolAgeChildrenEnrolled ? (
            <>
              <CheckboxGroup
                className="mt-4"
                label="If no, specify reason"
                options={unmetMedicalReasonOptions}
                values={draft.educationLivelihood.nonEnrollmentReasons}
                onToggle={(value) =>
                  patchDraft((current) => ({
                    ...current,
                    educationLivelihood: {
                      ...current.educationLivelihood,
                      nonEnrollmentReasons: toggleArrayValue(
                        current.educationLivelihood.nonEnrollmentReasons,
                        value,
                      ),
                    },
                  }))
                }
              />
              {draft.educationLivelihood.nonEnrollmentReasons.includes("OTHER") ? (
                <Field label="Non-enrollment reason other" className="mt-4">
                  <input
                    value={draft.educationLivelihood.nonEnrollmentReasonOther ?? ""}
                    onChange={(event) =>
                      patchDraft((current) => ({
                        ...current,
                        educationLivelihood: {
                          ...current.educationLivelihood,
                          nonEnrollmentReasonOther: event.target.value,
                        },
                      }))
                    }
                    className="input-field"
                  />
                </Field>
              ) : null}
            </>
          ) : null}

          <Field label="Main source of income" className="mt-4">
            <input
              value={draft.educationLivelihood.mainSourceOfIncome}
              onChange={(event) =>
                patchDraft((current) => ({
                  ...current,
                  educationLivelihood: {
                    ...current.educationLivelihood,
                    mainSourceOfIncome: event.target.value,
                  },
                }))
              }
              className="input-field"
            />
          </Field>

          <CheckboxGroup
            className="mt-4"
            label="Received government assistance?"
            options={governmentAssistanceOptions}
            values={draft.educationLivelihood.governmentAssistance}
            onToggle={(value) =>
              patchDraft((current) => {
                const nextValues: EducationLivelihoodSection["governmentAssistance"] =
                  value === "NONE"
                    ? ["NONE"]
                    : toggleArrayValue(
                        current.educationLivelihood.governmentAssistance.filter(
                          (entry) => entry !== "NONE",
                        ),
                        value,
                      );

                return {
                  ...current,
                  educationLivelihood: {
                    ...current.educationLivelihood,
                    governmentAssistance: nextValues.length > 0 ? nextValues : ["NONE"],
                  },
                };
              })
            }
          />
          {draft.educationLivelihood.governmentAssistance.includes("OTHER") ? (
            <Field label="Government assistance other" className="mt-4">
              <input
                value={draft.educationLivelihood.governmentAssistanceOther ?? ""}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    educationLivelihood: {
                      ...current.educationLivelihood,
                      governmentAssistanceOther: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          ) : null}

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <BooleanChoice
              label="Family involved in a community organization?"
              value={draft.socialParticipation.inCommunityOrganization}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  socialParticipation: {
                    ...current.socialParticipation,
                    inCommunityOrganization: value,
                  },
                }))
              }
            />
            {draft.socialParticipation.inCommunityOrganization ? (
              <Field label="If yes, please specify">
                <input
                  value={draft.socialParticipation.communityOrganizationDetails ?? ""}
                  onChange={(event) =>
                    patchDraft((current) => ({
                      ...current,
                      socialParticipation: {
                        ...current.socialParticipation,
                        communityOrganizationDetails: event.target.value,
                      },
                    }))
                  }
                  className="input-field"
                />
              </Field>
            ) : null}
          </div>
        </SectionCard>

        <SectionCard
          title="Vulnerability, devices, and observation"
          eyebrow="Page 4"
          description="These fields close the profile with dependency markers, transportation access, device inventory, and the final field observation."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <BooleanChoice
              label="Elderly or senior citizen present?"
              value={draft.vulnerability.seniorPresent}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  vulnerability: { ...current.vulnerability, seniorPresent: value },
                }))
              }
            />
            <BooleanChoice
              label="Person with a disability present?"
              value={draft.vulnerability.pwdPresent}
              onChange={(value) =>
                patchDraft((current) => ({
                  ...current,
                  vulnerability: { ...current.vulnerability, pwdPresent: value },
                }))
              }
            />
          </div>

          {draft.vulnerability.pwdPresent ? (
            <Field label="Disability details" className="mt-4">
              <input
                value={draft.vulnerability.pwdDetails ?? ""}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    vulnerability: {
                      ...current.vulnerability,
                      pwdDetails: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          ) : null}

          <CheckboxGroup
            className="mt-4"
            label="Primary mode of transportation"
            options={transportationModeOptions}
            values={draft.vulnerability.transportationModes}
            onToggle={(value) =>
              patchDraft((current) => ({
                ...current,
                vulnerability: {
                  ...current.vulnerability,
                  transportationModes: toggleArrayValue(
                    current.vulnerability.transportationModes,
                    value,
                  ),
                },
              }))
            }
          />

          <CheckboxGroup
            className="mt-4"
            label="Devices available at home"
            options={homeDeviceOptions}
            values={draft.vulnerability.homeDevices}
            onToggle={(value) =>
              patchDraft((current) => ({
                ...current,
                vulnerability: {
                  ...current.vulnerability,
                  homeDevices: toggleArrayValue(current.vulnerability.homeDevices, value),
                },
              }))
            }
          />

          {draft.vulnerability.homeDevices.includes("OTHER") ? (
            <Field label="Home device other" className="mt-4">
              <input
                value={draft.vulnerability.homeDeviceOther ?? ""}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    vulnerability: {
                      ...current.vulnerability,
                      homeDeviceOther: event.target.value,
                    },
                  }))
                }
                className="input-field"
              />
            </Field>
          ) : null}

          <Field label="Final observation" className="mt-4">
            <textarea
              value={draft.vulnerability.finalObservation}
              onChange={(event) =>
                patchDraft((current) => ({
                  ...current,
                  vulnerability: {
                    ...current.vulnerability,
                    finalObservation: event.target.value,
                  },
                }))
              }
              rows={5}
              className="input-field"
            />
          </Field>
        </SectionCard>
      </div>

      <SectionCard
        title="Consent and certification"
        eyebrow="Page 4 footer"
        description="Submission is blocked until the interviewee and interviewer signatures are explicitly confirmed together with the privacy notice and certification."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Field label="Name of interviewee (optional)">
            <input
              value={draft.consent.intervieweeName ?? ""}
              onChange={(event) =>
                patchDraft((current) => ({
                  ...current,
                  consent: { ...current.consent, intervieweeName: event.target.value },
                }))
              }
              className="input-field"
            />
          </Field>
          <Field label="Name of interviewer">
            <input
              value={draft.consent.interviewerName}
              onChange={(event) =>
                patchDraft((current) => ({
                  ...current,
                  consent: { ...current.consent, interviewerName: event.target.value },
                }))
              }
              className="input-field"
            />
          </Field>
          <Field label="Date accomplished">
            <input
              type="date"
              value={draft.consent.dateAccomplished}
              onChange={(event) =>
                patchDraft((current) => ({
                  ...current,
                  consent: { ...current.consent, dateAccomplished: event.target.value },
                }))
              }
              className="input-field"
            />
          </Field>
          <Field label="Designation">
            <input
              value={draft.consent.designation}
              onChange={(event) =>
                patchDraft((current) => ({
                  ...current,
                  consent: { ...current.consent, designation: event.target.value },
                }))
              }
              className="input-field"
            />
          </Field>
          <Field label="Affiliation">
            <input
              value={draft.consent.affiliation ?? ""}
              onChange={(event) =>
                patchDraft((current) => ({
                  ...current,
                  consent: { ...current.consent, affiliation: event.target.value },
                }))
              }
              className="input-field"
            />
          </Field>
        </div>

        <ToggleGrid
          className="mt-5"
          items={[
            {
              label: "Privacy notice accepted",
              checked: draft.consent.privacyNoticeAccepted,
              onChange: (checked) =>
                patchDraft((current) => ({
                  ...current,
                  consent: { ...current.consent, privacyNoticeAccepted: checked },
                })),
            },
            {
              label: "Certification accepted",
              checked: draft.consent.certificationAccepted,
              onChange: (checked) =>
                patchDraft((current) => ({
                  ...current,
                  consent: { ...current.consent, certificationAccepted: checked },
                })),
            },
            {
              label: "Interviewee signature present",
              checked: draft.consent.intervieweeSignaturePresent,
              onChange: (checked) =>
                patchDraft((current) => ({
                  ...current,
                  consent: {
                    ...current.consent,
                    intervieweeSignaturePresent: checked,
                  },
                })),
            },
            {
              label: "Interviewer signature present",
              checked: draft.consent.interviewerSignaturePresent,
              onChange: (checked) =>
                patchDraft((current) => ({
                  ...current,
                  consent: {
                    ...current.consent,
                    interviewerSignaturePresent: checked,
                  },
                })),
            },
          ]}
        />

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={submitDraft}
            disabled={isPending}
            className="inline-flex items-center rounded-full bg-[var(--foreground)] px-5 py-3 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? "Submitting..." : "Submit profile"}
          </button>
          <button
            type="button"
            onClick={() => {
              window.localStorage.removeItem(storageKey);
              setDraft(createBlankDraft());
              setFeedback("Draft reset.");
            }}
            className="inline-flex items-center rounded-full bg-white px-5 py-3 text-sm font-medium text-[var(--foreground)]"
          >
            Reset draft
          </button>
        </div>

        {feedback ? <p className="mt-4 text-sm text-[var(--muted)]">{feedback}</p> : null}
      </SectionCard>
    </div>
  );
}

function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={className}>
      <span className="mb-2 block text-sm text-[var(--muted)]">{label}</span>
      {children}
    </label>
  );
}

function SingleChoiceField<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: T | undefined;
  options: Option<T>[];
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div className={className}>
      <span className="mb-2 block text-sm text-[var(--muted)]">{label}</span>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${
              value === option.value
                ? "border-[var(--accent)] bg-[rgba(29,123,114,0.08)] text-[var(--accent-strong)]"
                : "border-[rgba(31,31,29,0.08)] bg-white text-[var(--foreground)]"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function BooleanChoice({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <SingleChoiceField
      label={label}
      value={value ? "YES" : "NO"}
      options={[
        { value: "YES", label: "Yes" },
        { value: "NO", label: "No" },
      ]}
      onChange={(next) => onChange(next === "YES")}
    />
  );
}

function CheckboxGroup<T extends string>({
  label,
  options,
  values,
  onToggle,
  className,
}: {
  label: string;
  options: Option<T>[];
  values: T[];
  onToggle: (value: T) => void;
  className?: string;
}) {
  return (
    <div className={className}>
      <span className="mb-2 block text-sm text-[var(--muted)]">{label}</span>
      <div className="grid gap-2 md:grid-cols-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex items-center justify-between rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white px-4 py-3 text-sm"
          >
            <span>{option.label}</span>
            <input
              type="checkbox"
              checked={values.includes(option.value)}
              onChange={() => onToggle(option.value)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </label>
        ))}
      </div>
    </div>
  );
}

function ToggleGrid({
  items,
  className,
}: {
  items: {
    label: string;
    checked: boolean;
    onChange: (value: boolean) => void;
  }[];
  className?: string;
}) {
  return (
    <div className={`grid gap-3 md:grid-cols-2 xl:grid-cols-4 ${className ?? ""}`}>
      {items.map((item) => (
        <label
          key={item.label}
          className="flex items-center justify-between rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white/70 px-4 py-3 text-sm"
        >
          <span>{item.label}</span>
          <input
            type="checkbox"
            checked={item.checked}
            onChange={(event) => item.onChange(event.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
        </label>
      ))}
    </div>
  );
}
