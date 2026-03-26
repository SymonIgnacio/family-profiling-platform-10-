import { AppShell } from "@/components/app-shell";
import { ImportConsole } from "@/components/imports/import-console";
import { getCurrentUser } from "@/lib/auth";
import { canExportData } from "@/lib/permissions";

export default async function ImportsPage() {
  const user = await getCurrentUser();

  return (
    <AppShell
      currentPath="/imports"
      eyebrow="Spreadsheet exchange"
      title="Import, validate, and export data without breaking the model."
      description="Workbook templates preserve a clean contract for household masters, member rosters, and profile responses so partner data can move safely into the platform."
      user={user}
    >
      <ImportConsole canExport={canExportData(user.role)} />
    </AppShell>
  );
}
