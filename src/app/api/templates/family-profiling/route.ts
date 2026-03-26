import { buildTemplateWorkbook, workbookToBuffer } from "@/lib/workbook";

export async function GET() {
  const buffer = workbookToBuffer(buildTemplateWorkbook());

  return new Response(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="family-profiling-template.xlsx"',
    },
  });
}
