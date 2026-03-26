import { NextResponse } from "next/server";
import * as XLSX from "xlsx";

import { HOUSEHOLD_MASTER_HEADERS } from "@/lib/domain";
import { validateWorkbookShape } from "@/lib/validation";
import { workbookToJson } from "@/lib/workbook";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      {
        valid: false,
        errors: [{ sheet: "Upload", message: "Please attach a workbook or CSV file." }],
      },
      { status: 400 },
    );
  }

  const buffer = await file.arrayBuffer();

  if (file.name.toLowerCase().endsWith(".csv")) {
    const workbook = XLSX.read(buffer, { type: "array" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
    const sample = rows[0] ?? {};
    const missing = HOUSEHOLD_MASTER_HEADERS.filter((header) => !(header in sample));

    return NextResponse.json({
      valid: missing.length === 0,
      message:
        missing.length === 0
          ? "CSV passed household master validation."
          : "CSV must match the household master header contract.",
      errors: missing.map((header) => ({
        sheet: "Households",
        message: `Missing required column '${header}'.`,
      })),
    });
  }

  const workbook = workbookToJson(buffer);
  const result = validateWorkbookShape(workbook);

  return NextResponse.json(result);
}
