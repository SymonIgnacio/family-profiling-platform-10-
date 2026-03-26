import { AppShell } from "@/components/app-shell";
import { IntakeForm } from "@/components/intake/intake-form";
import { getCurrentUser } from "@/lib/auth";

export default async function IntakePage() {
  const user = await getCurrentUser();

  return (
    <AppShell
      currentPath="/intake"
      eyebrow="Partner-assisted encoding"
      title="Capture structured profiles without losing field nuance."
      description="The intake flow mirrors the form’s sections, keeps draft progress visible, and blocks submission until consent and certification are complete."
      user={user}
    >
      <IntakeForm />
    </AppShell>
  );
}
