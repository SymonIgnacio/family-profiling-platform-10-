import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { canEditHousehold } from "@/lib/permissions";
import { submitDraftProfile } from "@/lib/repository";
import { intakeSchema } from "@/lib/validation";

type RouteContext = {
  params: Promise<{
    profileId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  const actor = await getCurrentUser();

  if (!canEditHousehold(actor.role)) {
    return NextResponse.json({ message: "You do not have edit access." }, { status: 403 });
  }

  const payload = await request.json().catch(() => null);
  const validation = intakeSchema.safeParse(payload);

  if (!validation.success) {
    return NextResponse.json(
      {
        message: "The draft payload is incomplete. Review the household, roster, and consent sections.",
        issues: validation.error.flatten(),
      },
      { status: 400 },
    );
  }

  try {
    const { profileId } = await context.params;
    const result = await submitDraftProfile(profileId, validation.data, actor);

    return NextResponse.json(
      {
        householdId: result.householdId,
        profileId: result.profileId,
        status: result.status,
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        message: error instanceof Error ? error.message : "Unable to submit draft profile.",
      },
      { status: 400 },
    );
  }
}
