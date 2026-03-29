import { PrismaClient } from "@prisma/client";
import type { Prisma } from "@prisma/client";

import { DEMO_ROLE_COPY, type AssistanceType, type HouseholdRecord } from "../src/lib/domain";
import { demoUsers, households, organizations } from "../src/lib/mock-data";
import { scoreHousehold } from "../src/lib/risk";

const prisma = new PrismaClient();

function parseDate(value: string) {
  return new Date(`${value}T00:00:00.000Z`);
}

function toPrismaAssistanceType(value: AssistanceType) {
  if (value === "4Ps") {
    return "FOUR_PS";
  }

  return value;
}

function buildVulnerabilityFlagRows(household: HouseholdRecord) {
  const risk = scoreHousehold(household);

  return [
    {
      category: "HEALTH_ACCESS",
      score: risk.domainScores.healthAccess,
      critical: risk.domainScores.healthAccess >= 70,
      note: null,
    },
    {
      category: "NUTRITION",
      score: risk.domainScores.nutrition,
      critical: risk.domainScores.nutrition >= 70,
      note: null,
    },
    {
      category: "EDUCATION",
      score: risk.domainScores.education,
      critical: risk.domainScores.education >= 70,
      note: null,
    },
    {
      category: "LIVELIHOOD",
      score: risk.domainScores.livelihood,
      critical: risk.domainScores.livelihood >= 70,
      note: null,
    },
    {
      category: "HOUSING_ENVIRONMENT",
      score: risk.domainScores.housingEnvironment,
      critical: risk.domainScores.housingEnvironment >= 70,
      note: null,
    },
    {
      category: "DEPENDENCY",
      score: risk.domainScores.dependency,
      critical: risk.domainScores.dependency >= 70,
      note: null,
    },
    ...risk.criticalFlags.map((flag) => ({
      category: "CRITICAL_FLAG",
      score: 100,
      critical: true,
      note: flag,
    })),
  ];
}

async function resetDatabase() {
  await prisma.auditLog.deleteMany();
  await prisma.profileVulnerabilityFlag.deleteMany();
  await prisma.profileVulnerability.deleteMany();
  await prisma.profileSocialParticipation.deleteMany();
  await prisma.profileEducationLivelihood.deleteMany();
  await prisma.profileHealthNutrition.deleteMany();
  await prisma.profileHousingSanitation.deleteMany();
  await prisma.consentRecord.deleteMany();
  await prisma.referral.deleteMany();
  await prisma.followUp.deleteMany();
  await prisma.assistanceRecord.deleteMany();
  await prisma.caseFile.deleteMany();
  await prisma.householdMember.deleteMany();
  await prisma.householdProfile.deleteMany();
  await prisma.household.deleteMany();
  await prisma.importBatch.deleteMany();
  await prisma.userRoleAssignment.deleteMany();
  await prisma.role.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();
}

async function seedOrganizations() {
  for (const organization of organizations) {
    await prisma.organization.create({
      data: {
        id: organization.id,
        name: organization.name,
        barangays: organization.barangays,
      },
    });
  }
}

async function seedRolesAndUsers() {
  for (const [role, description] of Object.entries(DEMO_ROLE_COPY)) {
    await prisma.role.create({
      data: {
        name: role as keyof typeof DEMO_ROLE_COPY,
        description,
      },
    });
  }

  for (const user of demoUsers) {
    await prisma.user.create({
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        passwordHash: user.password,
        organizationId: user.organizationId,
      },
    });

    const role = await prisma.role.findUniqueOrThrow({
      where: {
        name: user.role,
      },
    });

    await prisma.userRoleAssignment.create({
      data: {
        userId: user.id,
        roleId: role.id,
      },
    });
  }
}

async function seedHouseholds() {
  for (const household of households) {
    await prisma.household.create({
      data: {
        id: household.id,
        externalId: household.id,
        barangay: household.barangay,
        purok: household.purok,
        organizationId: household.organizationId,
        assignedEncoderId: household.assignedEncoderId,
        lastContactAt: parseDate(household.lastContactAt),
        createdAt: parseDate(household.createdAt),
        updatedAt: parseDate(household.updatedAt),
      },
    });

    await prisma.householdProfile.create({
      data: {
        id: household.profile.id,
        householdId: household.id,
        version: household.profile.version,
        status: household.profile.status,
        collectedAt: parseDate(household.profile.collectedAt),
        submittedAt: household.profile.submittedAt
          ? parseDate(household.profile.submittedAt)
          : null,
        createdById: household.assignedEncoderId,
        basicHousehold: household.profile.basicHousehold as Prisma.InputJsonValue,
        memberCount: household.profile.members.length,
        rawSnapshot: household.profile.rawSnapshot as Prisma.InputJsonValue,
        createdAt: parseDate(household.createdAt),
        updatedAt: parseDate(household.updatedAt),
      },
    });

    await prisma.profileHousingSanitation.create({
      data: {
        profileId: household.profile.id,
        ...household.profile.housingSanitation,
      },
    });

    await prisma.profileHealthNutrition.create({
      data: {
        profileId: household.profile.id,
        ...household.profile.healthNutrition,
      },
    });

    await prisma.profileEducationLivelihood.create({
      data: {
        profileId: household.profile.id,
        ...household.profile.educationLivelihood,
      },
    });

    await prisma.profileSocialParticipation.create({
      data: {
        profileId: household.profile.id,
        inCommunityOrganization:
          household.profile.socialParticipation.inCommunityOrganization,
        organizationNames: household.profile.socialParticipation.communityOrganizationDetails
          ? [household.profile.socialParticipation.communityOrganizationDetails]
          : [],
      },
    });

    await prisma.profileVulnerability.create({
      data: {
        profileId: household.profile.id,
        ...household.profile.vulnerability,
      },
    });

    for (const member of household.profile.members) {
      await prisma.householdMember.create({
        data: {
          id: member.id,
          householdId: household.id,
          profileId: household.profile.id,
          fullName: member.fullName,
          sex: member.sex,
          age: member.age,
          relationshipToHead: member.relationshipToHead,
          civilStatus: member.civilStatus,
          educationalAttainment: member.educationalAttainment,
          occupation: member.occupation,
          monthlyIncome: member.monthlyIncome,
          createdAt: parseDate(household.createdAt),
          updatedAt: parseDate(household.updatedAt),
        },
      });
    }

    await prisma.consentRecord.create({
      data: {
        id: `${household.profile.id}-CONSENT`,
        householdId: household.id,
        profileId: household.profile.id,
        intervieweeName: household.profile.consent.intervieweeName,
        intervieweeSignaturePresent:
          household.profile.consent.intervieweeSignaturePresent,
        interviewerName: household.profile.consent.interviewerName,
        interviewerSignaturePresent:
          household.profile.consent.interviewerSignaturePresent,
        designation: household.profile.consent.designation,
        affiliation: household.profile.consent.affiliation,
        privacyNoticeAccepted: household.profile.consent.privacyNoticeAccepted,
        certificationAccepted: household.profile.consent.certificationAccepted,
        dateAccomplished: parseDate(household.profile.consent.dateAccomplished),
        createdAt: parseDate(household.profile.consent.dateAccomplished),
      },
    });

    const flags = buildVulnerabilityFlagRows(household);

    for (const [index, flag] of flags.entries()) {
      await prisma.profileVulnerabilityFlag.create({
        data: {
          id: `${household.profile.id}-FLAG-${index + 1}`,
          profileId: household.profile.id,
          category: flag.category,
          score: flag.score,
          critical: flag.critical,
          note: flag.note,
        },
      });
    }

    for (const record of household.assistanceRecords) {
      await prisma.assistanceRecord.create({
        data: {
          id: record.id,
          householdId: household.id,
          type: toPrismaAssistanceType(record.type),
          description: record.description,
          source: record.source,
          grantedAt: parseDate(record.grantedAt),
        },
      });
    }

    for (const referral of household.referrals) {
      const owner = demoUsers.find((user) => user.name === referral.owner);

      await prisma.referral.create({
        data: {
          id: referral.id,
          householdId: household.id,
          ownerId: owner?.id,
          title: referral.title,
          note: referral.note,
          status: referral.status,
          dueDate: parseDate(referral.dueDate),
          createdAt: parseDate(household.createdAt),
          updatedAt: parseDate(household.updatedAt),
        },
      });
    }

    for (const followUp of household.followUps) {
      const owner = demoUsers.find((user) => user.name === followUp.owner);

      await prisma.followUp.create({
        data: {
          id: followUp.id,
          householdId: household.id,
          ownerId: owner?.id,
          status: followUp.status,
          scheduledAt: parseDate(followUp.scheduledAt),
          note: followUp.note,
          createdAt: parseDate(household.createdAt),
          updatedAt: parseDate(household.updatedAt),
        },
      });
    }

    await prisma.auditLog.create({
      data: {
        id: `${household.profile.id}-AUDIT`,
        actorId: household.assignedEncoderId,
        profileId: household.profile.id,
        action: "SEEDED_PROFILE",
        entityType: "HouseholdProfile",
        entityId: household.profile.id,
        metadata: {
          householdId: household.id,
          status: household.profile.status,
        },
        createdAt: parseDate(household.updatedAt),
      },
    });
  }
}

async function main() {
  await resetDatabase();
  await seedOrganizations();
  await seedRolesAndUsers();
  await seedHouseholds();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
