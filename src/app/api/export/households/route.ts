import { buildExportWorkbook, exportHouseholdCsv, workbookToBuffer } from "@/lib/workbook";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") ?? "xlsx";

  if (format === "csv") {
    return new Response(exportHouseholdCsv(), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="households-export.csv"',
      },
    });
  }

  const buffer = workbookToBuffer(buildExportWorkbook());

  return new Response(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="households-export.xlsx"',
    },
  });
}
