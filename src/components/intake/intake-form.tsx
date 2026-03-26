"use client";

import { Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState, useTransition } from "react";

import { SectionCard } from "@/components/section-card";
import { intakeSchema } from "@/lib/validation";

type MemberDraft = {
  id: string;
  fullName: string;
  age: number;
  relationshipToHead: string;
};

type IntakeDraft = {
  status: "DRAFT" | "SUBMITTED";
  savedAt: string;
  headOfHousehold: string;
  address: string;
  contactNumber: string;
  sectorTags: string;
  interviewerName: string;
  designation: string;
  houseType: string;
  mealsPerDay: number;
  incomeSource: string;
  incomeSufficient: boolean;
  unmetMedicalNeed: boolean;
  floodProne: boolean;
  pregnantPresent: boolean;
  schoolAgeChildrenEnrolled: boolean;
  finalObservation: string;
  privacyAccepted: boolean;
  certificationAccepted: boolean;
  intervieweeSignaturePresent: boolean;
  members: MemberDraft[];
};

const storageKey = "family-profiling-intake-draft";

function createBlankDraft(): IntakeDraft {
  return {
    status: "DRAFT",
    savedAt: "",
    headOfHousehold: "",
    address: "",
    contactNumber: "",
    sectorTags: "",
    interviewerName: "",
    designation: "",
    houseType: "OWNED",
    mealsPerDay: 3,
    incomeSource: "",
    incomeSufficient: false,
    unmetMedicalNeed: false,
    floodProne: false,
    pregnantPresent: false,
    schoolAgeChildrenEnrolled: true,
    finalObservation: "",
    privacyAccepted: false,
    certificationAccepted: false,
    intervieweeSignaturePresent: false,
    members: [
      { id: crypto.randomUUID(), fullName: "", age: 0, relationshipToHead: "" },
    ],
  };
}

function loadInitialDraft() {
  if (typeof window === "undefined") {
    return createBlankDraft();
  }

  const saved = window.localStorage.getItem(storageKey);

  if (!saved) {
    return createBlankDraft();
  }

  try {
    return JSON.parse(saved) as IntakeDraft;
  } catch {
    return createBlankDraft();
  }
}

export function IntakeForm() {
  const [draft, setDraft] = useState<IntakeDraft>(loadInitialDraft);
  const [feedback, setFeedback] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(draft));
  }, [draft]);

  function patchDraft(updater: (current: IntakeDraft) => IntakeDraft) {
    setDraft((current) => ({
      ...updater(current),
      savedAt: new Date().toLocaleTimeString(),
    }));
  }

  const sectionStates = [
    {
      label: "Household",
      complete:
        Boolean(draft.headOfHousehold) &&
        Boolean(draft.address) &&
        Boolean(draft.interviewerName) &&
        Boolean(draft.designation),
    },
    {
      label: "Roster",
      complete:
        draft.members.length > 0 &&
        draft.members.every(
          (member) => member.fullName && member.age >= 0 && member.relationshipToHead,
        ),
    },
    {
      label: "Risks",
      complete: Boolean(draft.houseType) && Boolean(draft.incomeSource),
    },
    {
      label: "Consent",
      complete:
        draft.privacyAccepted &&
        draft.certificationAccepted &&
        draft.intervieweeSignaturePresent,
    },
  ];

  const completion = Math.round(
    (sectionStates.filter((section) => section.complete).length / sectionStates.length) * 100,
  );

  function updateMember(id: string, field: keyof MemberDraft, value: string | number) {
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
      members: [
        ...current.members,
        {
          id: crypto.randomUUID(),
          fullName: "",
          age: 0,
          relationshipToHead: "",
        },
      ],
    }));
  }

  function removeMember(id: string) {
    patchDraft((current) => ({
      ...current,
      members: current.members.filter((member) => member.id !== id),
    }));
  }

  function submitDraft() {
    const validation = intakeSchema.safeParse({
      headOfHousehold: draft.headOfHousehold,
      address: draft.address,
      contactNumber: draft.contactNumber,
      interviewerName: draft.interviewerName,
      designation: draft.designation,
      members: draft.members,
      consentAccepted: draft.certificationAccepted,
      privacyAccepted: draft.privacyAccepted,
    });

    if (!validation.success || !draft.intervieweeSignaturePresent) {
      setFeedback(
        "Complete the household identity, roster, privacy notice, certification, and signature before submitting.",
      );
      return;
    }

    startTransition(() => {
      patchDraft((current) => ({ ...current, status: "SUBMITTED" }));
      setFeedback(
        "Profile submitted in demo mode. In production this would create a versioned household profile and queue audit logs.",
      );
    });
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="surface-panel rounded-[26px] p-6">
          <p className="font-display text-xs uppercase tracking-[0.28em] text-[var(--muted)]">
            Draft state
          </p>
          <h3 className="mt-3 font-display text-3xl font-semibold">
            Interviewer-first intake flow
          </h3>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
            Autosaves locally, tracks section completion, and keeps the final certification
            explicit before a profile can move out of draft.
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
            <p>Use this screen for partner-assisted encoding and section completion checks.</p>
          </div>
        </div>

        <div className="surface-panel rounded-[26px] p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Head of household">
              <input
                value={draft.headOfHousehold}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    headOfHousehold: event.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white px-4 py-3 text-sm outline-none"
              />
            </Field>

            <Field label="Contact number">
              <input
                value={draft.contactNumber}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    contactNumber: event.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white px-4 py-3 text-sm outline-none"
              />
            </Field>
          </div>

          <Field label="Address" className="mt-4">
            <input
              value={draft.address}
              onChange={(event) =>
                patchDraft((current) => ({ ...current, address: event.target.value }))
              }
              className="w-full rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white px-4 py-3 text-sm outline-none"
            />
          </Field>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Field label="Sector tags">
              <input
                value={draft.sectorTags}
                onChange={(event) =>
                  patchDraft((current) => ({ ...current, sectorTags: event.target.value }))
                }
                placeholder="Urban poor | Migrants"
                className="w-full rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white px-4 py-3 text-sm outline-none"
              />
            </Field>

            <Field label="Type of house">
              <select
                value={draft.houseType}
                onChange={(event) =>
                  patchDraft((current) => ({ ...current, houseType: event.target.value }))
                }
                className="w-full rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white px-4 py-3 text-sm outline-none"
              >
                <option value="OWNED">Owned</option>
                <option value="RENTED">Rented</option>
                <option value="SHARED">Shared</option>
              </select>
            </Field>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Field label="Interviewer name">
              <input
                value={draft.interviewerName}
                onChange={(event) =>
                  patchDraft((current) => ({
                    ...current,
                    interviewerName: event.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white px-4 py-3 text-sm outline-none"
              />
            </Field>

            <Field label="Designation">
              <input
                value={draft.designation}
                onChange={(event) =>
                  patchDraft((current) => ({ ...current, designation: event.target.value }))
                }
                className="w-full rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white px-4 py-3 text-sm outline-none"
              />
            </Field>
          </div>
        </div>
      </div>

      <SectionCard
        title="Member roster"
        eyebrow="Demographics"
        description="Capture at least one member and preserve the relationship to the head of household."
      >
        <div className="space-y-4">
          {draft.members.map((member, index) => (
            <div
              key={member.id}
              className="grid gap-3 rounded-[24px] border border-[rgba(31,31,29,0.08)] bg-white/70 p-4 md:grid-cols-[1.4fr_0.6fr_1fr_auto]"
            >
              <Field label={`Member ${index + 1}`}>
                <input
                  value={member.fullName}
                  onChange={(event) =>
                    updateMember(member.id, "fullName", event.target.value)
                  }
                  className="w-full rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white px-4 py-3 text-sm outline-none"
                />
              </Field>

              <Field label="Age">
                <input
                  type="number"
                  value={member.age}
                  onChange={(event) =>
                    updateMember(member.id, "age", Number(event.target.value))
                  }
                  className="w-full rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white px-4 py-3 text-sm outline-none"
                />
              </Field>

              <Field label="Relationship">
                <input
                  value={member.relationshipToHead}
                  onChange={(event) =>
                    updateMember(member.id, "relationshipToHead", event.target.value)
                  }
                  className="w-full rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white px-4 py-3 text-sm outline-none"
                />
              </Field>

              <button
                type="button"
                onClick={() => removeMember(member.id)}
                className="mt-auto inline-flex h-12 items-center justify-center rounded-2xl bg-[rgba(180,79,37,0.08)] px-4 text-[var(--alert)]"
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

      <SectionCard
        title="Risk and services snapshot"
        eyebrow="Health · Livelihood · Environment"
        description="Collect the high-signal operational variables that drive vulnerability scoring and routing."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Field label="Meals per day">
            <input
              type="number"
              value={draft.mealsPerDay}
              onChange={(event) =>
                patchDraft((current) => ({
                  ...current,
                  mealsPerDay: Number(event.target.value),
                }))
              }
              className="w-full rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white px-4 py-3 text-sm outline-none"
            />
          </Field>
          <Field label="Main source of income">
            <input
              value={draft.incomeSource}
              onChange={(event) =>
                patchDraft((current) => ({
                  ...current,
                  incomeSource: event.target.value,
                }))
              }
              className="w-full rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white px-4 py-3 text-sm outline-none"
            />
          </Field>
          <ToggleGrid
            items={[
              {
                label: "Income is sufficient",
                checked: draft.incomeSufficient,
                onChange: (checked) =>
                  patchDraft((current) => ({ ...current, incomeSufficient: checked })),
              },
              {
                label: "Unmet medical need",
                checked: draft.unmetMedicalNeed,
                onChange: (checked) =>
                  patchDraft((current) => ({ ...current, unmetMedicalNeed: checked })),
              },
              {
                label: "Flood-prone area",
                checked: draft.floodProne,
                onChange: (checked) =>
                  patchDraft((current) => ({ ...current, floodProne: checked })),
              },
              {
                label: "Pregnant present",
                checked: draft.pregnantPresent,
                onChange: (checked) =>
                  patchDraft((current) => ({ ...current, pregnantPresent: checked })),
              },
              {
                label: "Children enrolled",
                checked: draft.schoolAgeChildrenEnrolled,
                onChange: (checked) =>
                  patchDraft((current) => ({
                    ...current,
                    schoolAgeChildrenEnrolled: checked,
                  })),
              },
            ]}
          />
        </div>

        <Field label="Final observation" className="mt-4">
          <textarea
            value={draft.finalObservation}
            onChange={(event) =>
              patchDraft((current) => ({
                ...current,
                finalObservation: event.target.value,
              }))
            }
            rows={4}
            className="w-full rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white px-4 py-3 text-sm outline-none"
          />
        </Field>
      </SectionCard>

      <SectionCard
        title="Consent and submission"
        eyebrow="Certification"
        description="The record cannot be submitted until privacy notice, certification, and the interviewee signature are all confirmed."
      >
        <ToggleGrid
          items={[
            {
              label: "Privacy notice accepted",
              checked: draft.privacyAccepted,
              onChange: (checked) =>
                patchDraft((current) => ({ ...current, privacyAccepted: checked })),
            },
            {
              label: "Certification accepted",
              checked: draft.certificationAccepted,
              onChange: (checked) =>
                patchDraft((current) => ({
                  ...current,
                  certificationAccepted: checked,
                })),
            },
            {
              label: "Interviewee signature present",
              checked: draft.intervieweeSignaturePresent,
              onChange: (checked) =>
                patchDraft((current) => ({
                  ...current,
                  intervieweeSignaturePresent: checked,
                })),
            },
          ]}
        />

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={submitDraft}
            disabled={isPending}
            className="inline-flex items-center rounded-full bg-[var(--foreground)] px-5 py-3 text-sm font-medium text-[var(--background)] transition hover:opacity-90 disabled:opacity-50"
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

function ToggleGrid({
  items,
}: {
  items: {
    label: string;
    checked: boolean;
    onChange: (value: boolean) => void;
  }[];
}) {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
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
