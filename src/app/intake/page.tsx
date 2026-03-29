import { AppShell } from "@/components/app-shell";
import { IntakeForm } from "@/components/intake/intake-form";
import { getCurrentUser } from "@/lib/auth";
import { getEditableProfileDraft } from "@/lib/repository";

type IntakePageProps = {
  searchParams: Promise<{
    profileId?: string;
  }>;
};

export default async function IntakePage({ searchParams }: IntakePageProps) {
  const user = await getCurrentUser();
  const { profileId } = await searchParams;
  const editableDraft = profileId ? await getEditableProfileDraft(profileId) : null;
  const initialDraft = editableDraft
    ? {
        ...editableDraft.submission,
        status: editableDraft.submission.status ?? "DRAFT",
        savedAt: editableDraft.submission.savedAt ?? "",
      }
    : undefined;

  return (
    <AppShell
      currentPath="/intake"
      eyebrow="Partner-assisted encoding"
      title="Capture structured profiles in a compact encoding flow."
      description="The intake mirrors the full form, keeps draft progress visible, and blocks submission until consent and certification are complete."
      user={user}
    >
      <IntakeForm initialDraft={initialDraft} profileId={editableDraft?.profileId} />
    </AppShell>
  );
}
