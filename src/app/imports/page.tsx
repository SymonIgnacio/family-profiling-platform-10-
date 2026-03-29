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
      title="Validate and export workbook data with less friction."
      description="Templates, validation, and exports are kept on one compact page so admin users can move data without breaking the model."
      user={user}
    >
      <ImportConsole canExport={canExportData(user.role)} />
    </AppShell>
  );
}
