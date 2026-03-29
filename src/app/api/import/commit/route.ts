import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { buildImportCommitRecordsFromBuffer } from "@/lib/imports";
import { importProfilesFromWorkbook } from "@/lib/repository";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      {
        message: "Please attach a workbook before committing the import.",
      },
      { status: 400 },
    );
  }

  const actor = await getCurrentUser();
  const parsed = await buildImportCommitRecordsFromBuffer(
    await file.arrayBuffer(),
    file.name,
    actor.organizationName,
  );

  if (!parsed.preview.canCommit) {
    return NextResponse.json(
      {
        message: "Import cannot be committed until preview errors are resolved.",
        preview: parsed.preview,
      },
      { status: 400 },
    );
  }

  const batchId = await importProfilesFromWorkbook(parsed.commitRows, actor, file.name);

  return NextResponse.json({
    message: "Workbook import committed successfully.",
    batchId,
    preview: parsed.preview,
  });
}
