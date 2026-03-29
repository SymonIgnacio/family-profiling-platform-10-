import { NextResponse } from "next/server";

import { USER_ROLES } from "@/lib/domain";
import { getCurrentUser } from "@/lib/auth";
import { canManageUsers } from "@/lib/permissions";
import { updateUserRoles } from "@/lib/repository";

type RouteContext = {
  params: Promise<{
    userId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  const actor = await getCurrentUser();

  if (!canManageUsers(actor.role)) {
    return NextResponse.json({ message: "You do not have admin access." }, { status: 403 });
  }

  const contentType = request.headers.get("content-type") ?? "";

  try {
    let roles: string[] = [];

    if (contentType.includes("application/json")) {
      const payload = (await request.json()) as { roles?: string[] };
      roles = payload.roles ?? [];
    } else {
      const formData = await request.formData();
      roles = formData.getAll("roles").map((value) => String(value));
    }

    const normalizedRoles = roles.filter(
      (role): role is (typeof USER_ROLES)[number] => USER_ROLES.includes(role as (typeof USER_ROLES)[number]),
    );
    const { userId } = await context.params;

    await updateUserRoles(userId, normalizedRoles, actor);

    if (contentType.includes("application/json")) {
      return NextResponse.json({ message: "User roles updated." });
    }

    return NextResponse.redirect(new URL("/admin", request.url));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update user roles.";

    if (contentType.includes("application/json")) {
      return NextResponse.json({ message }, { status: 400 });
    }

    return NextResponse.redirect(new URL(`/admin?error=${encodeURIComponent(message)}`, request.url));
  }
}
