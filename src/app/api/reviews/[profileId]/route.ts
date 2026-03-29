import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { canReviewProfiles } from "@/lib/permissions";
import { reviewProfile } from "@/lib/repository";

type RouteContext = {
  params: Promise<{
    profileId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  const actor = await getCurrentUser();

  if (!canReviewProfiles(actor.role)) {
    return NextResponse.json({ message: "You do not have review access." }, { status: 403 });
  }

  const { profileId } = await context.params;
  const contentType = request.headers.get("content-type") ?? "";

  try {
    let action = "";
    let reviewNotes = "";
    let returnReason = "";

    if (contentType.includes("application/json")) {
      const payload = (await request.json()) as {
        action?: string;
        reviewNotes?: string;
        returnReason?: string;
      };
      action = payload.action ?? "";
      reviewNotes = payload.reviewNotes ?? "";
      returnReason = payload.returnReason ?? "";
    } else {
      const formData = await request.formData();
      action = String(formData.get("action") ?? "");
      reviewNotes = String(formData.get("reviewNotes") ?? "");
      returnReason = String(formData.get("returnReason") ?? "");
    }

    await reviewProfile(
      profileId,
      actor,
      action === "RETURN" ? "RETURN" : "APPROVE",
      {
        reviewNotes,
        returnReason,
      },
    );

    if (contentType.includes("application/json")) {
      return NextResponse.json({ message: "Review decision saved." });
    }

    return NextResponse.redirect(new URL("/reviews", request.url));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save review decision.";

    if (contentType.includes("application/json")) {
      return NextResponse.json({ message }, { status: 400 });
    }

    return NextResponse.redirect(new URL(`/reviews?error=${encodeURIComponent(message)}`, request.url));
  }
}
