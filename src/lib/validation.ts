import { z } from "zod";

import {
  HOUSEHOLD_MASTER_HEADERS,
  HOUSEHOLD_MEMBERS_HEADERS,
  PROFILE_RESPONSES_HEADERS,
} from "@/lib/domain";

export const intakeSchema = z.object({
  headOfHousehold: z.string().min(2),
  address: z.string().min(5),
  contactNumber: z.string().optional(),
  interviewerName: z.string().min(2),
  designation: z.string().min(2),
  members: z.array(
    z.object({
      fullName: z.string().min(2),
      age: z.coerce.number().min(0),
      relationshipToHead: z.string().min(2),
    }),
  ),
  consentAccepted: z.boolean(),
  privacyAccepted: z.boolean(),
});

const requiredWorkbookSheets = {
  Households: [...HOUSEHOLD_MASTER_HEADERS],
  Members: [...HOUSEHOLD_MEMBERS_HEADERS],
  Profiles: [...PROFILE_RESPONSES_HEADERS],
};

type RowRecord = Record<string, unknown>;

export function validateWorkbookShape(workbook: Record<string, RowRecord[]>) {
  const errors: { sheet: string; row?: number; message: string }[] = [];

  for (const [sheetName, headers] of Object.entries(requiredWorkbookSheets)) {
    const rows = workbook[sheetName];

    if (!rows) {
      errors.push({ sheet: sheetName, message: "Missing required sheet." });
      continue;
    }

    const sample = rows[0] ?? {};

    for (const header of headers) {
      if (!(header in sample)) {
        errors.push({
          sheet: sheetName,
          message: `Missing required column '${header}'.`,
        });
      }
    }

    rows.forEach((row, index) => {
      if (
        sheetName === "Households" &&
        (!row.household_id || !row.head_of_household || !row.address)
      ) {
        errors.push({
          sheet: sheetName,
          row: index + 2,
          message: "Household rows must include household_id, head_of_household, and address.",
        });
      }

      if (sheetName === "Members" && (!row.household_id || !row.full_name)) {
        errors.push({
          sheet: sheetName,
          row: index + 2,
          message: "Member rows must include household_id and full_name.",
        });
      }

      if (sheetName === "Profiles" && (!row.household_id || !row.profile_id)) {
        errors.push({
          sheet: sheetName,
          row: index + 2,
          message: "Profile rows must include household_id and profile_id.",
        });
      }
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    requiredWorkbookSheets,
  };
}
