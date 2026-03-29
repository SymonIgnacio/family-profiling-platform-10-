import { getCurrentUser } from "@/lib/auth";
import { recordHouseholdExport } from "@/lib/repository";
import { buildExportWorkbook, exportHouseholdCsv, workbookToBuffer } from "@/lib/workbook";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") ?? "xlsx";
  const actor = await getCurrentUser();

  await recordHouseholdExport(actor, format === "csv" ? "csv" : "xlsx");

  if (format === "csv") {
    return new Response(await exportHouseholdCsv(), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="households-export.csv"',
      },
    });
  }

  const buffer = workbookToBuffer(await buildExportWorkbook());

  return new Response(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="households-export.xlsx"',
    },
  });
}
