import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { createHouseholdFromIntake } from "@/lib/repository";
import { intakeSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const validation = intakeSchema.safeParse(payload);

  if (!validation.success) {
    return NextResponse.json(
      {
        message:
          "The intake payload is incomplete. Review the household, roster, and consent sections.",
        issues: validation.error.flatten(),
      },
      { status: 400 },
    );
  }

  const actor = await getCurrentUser();
  const result = await createHouseholdFromIntake(validation.data, actor);

  return NextResponse.json(
    {
      householdId: result.householdId,
      profileId: result.profileId,
      status: result.status,
    },
    { status: 201 },
  );
}
