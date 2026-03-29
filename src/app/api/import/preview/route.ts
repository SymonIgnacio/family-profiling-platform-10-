import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { previewImportBuffer } from "@/lib/imports";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      {
        valid: false,
        canCommit: false,
        sourceType: "xlsx",
        summary: {
          households: 0,
          members: 0,
          profiles: 0,
          newHouseholds: 0,
          existingHouseholds: 0,
        },
        errors: [{ sheet: "Upload", message: "Please attach a workbook or CSV file.", level: "error" }],
        warnings: [],
      },
      { status: 400 },
    );
  }

  const actor = await getCurrentUser();
  const preview = await previewImportBuffer(
    await file.arrayBuffer(),
    file.name,
    actor.organizationName,
  );

  return NextResponse.json(preview);
}
