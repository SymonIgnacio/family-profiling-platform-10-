import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { canEditHousehold } from "@/lib/permissions";
import { createCorrectionDraft } from "@/lib/repository";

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

  const { profileId } = await context.params;
  const contentType = request.headers.get("content-type") ?? "";

  try {
    const draft = await createCorrectionDraft(profileId, actor);

    if (contentType.includes("application/json")) {
      return NextResponse.json({
        message: "Correction draft created.",
        householdId: draft.householdId,
        profileId: draft.profileId,
      });
    }

    return NextResponse.redirect(new URL(`/intake?profileId=${draft.profileId}`, request.url));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create correction draft.";

    if (contentType.includes("application/json")) {
      return NextResponse.json({ message }, { status: 400 });
    }

    return NextResponse.redirect(new URL(`/households?error=${encodeURIComponent(message)}`, request.url));
  }
}
