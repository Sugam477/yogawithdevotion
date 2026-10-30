import { Suspense } from "react";
import { AccountMenuButton } from "@/components/ui/AccountMenuButton";
import { SignInLink } from "@/components/ui/SignInLink";
import { Skeleton } from "@/components/ui/Skeleton";
import { getCurrentUser, isAdmin } from "@/lib/entitlements";

/**
 * The header's account control: a sign-in link for visitors, or the signed-in
 * person's initial with their menu. It reads the session, so it streams in
 * behind a boundary while the rest of the page stays static.
 */
export function AccountMenu() {
  return (
    <Suspense fallback={<Skeleton className="size-11 rounded-full" />}>
      <AccountMenuForCurrentUser />
    </Suspense>
  );
}

async function AccountMenuForCurrentUser() {
  const user = await getCurrentUser();

  if (!user) return <SignInLink />;

  return <AccountMenuButton name={user.name} email={user.email} isAdmin={isAdmin(user)} />;
}
