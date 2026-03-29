import { SignInPanel } from "@/components/signin/signin-panel";
import { getSignInAccounts } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function SignInPage() {
  const users = await getSignInAccounts();

  return <SignInPanel users={users} />;
}
