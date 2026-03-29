import type { UserRole } from "@/lib/domain";

export function canViewHouseholdPII(role: UserRole) {
  return role !== "ANALYST";
}

export function canEditHousehold(role: UserRole) {
  return role === "ADMIN" || role === "PROGRAM_MANAGER" || role === "PARTNER_ENCODER";
}

export function canExportData(role: UserRole) {
  return role !== "PARTNER_ENCODER";
}

export function canManageReferrals(role: UserRole) {
  return role === "ADMIN" || role === "PROGRAM_MANAGER";
}

export function canReviewProfiles(role: UserRole) {
  return role === "ADMIN" || role === "PROGRAM_MANAGER";
}

export function canManageUsers(role: UserRole) {
  return role === "ADMIN";
}

export function canViewAdmin(role: UserRole) {
  return role === "ADMIN";
}

export function maskSensitiveValue(value: string, role: UserRole) {
  if (canViewHouseholdPII(role)) {
    return value;
  }

  if (!value) {
    return "Not available";
  }

  if (value.includes("@")) {
    const [name, domain] = value.split("@");
    return `${name.slice(0, 2)}***@${domain}`;
  }

  if (value.length <= 4) {
    return "****";
  }

  return `${value.slice(0, 2)}${"*".repeat(Math.max(4, value.length - 4))}${value.slice(-2)}`;
}
