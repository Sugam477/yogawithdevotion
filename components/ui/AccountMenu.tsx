import { UserRound } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { AccountMenuButton } from "@/components/ui/AccountMenuButton";
import { Skeleton } from "@/components/ui/Skeleton";
import { getCurrentUser, isAdmin, SIGN_IN_PATH } from "@/lib/entitlements";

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

  if (!user) {
    return (
      <Link href={SIGN_IN_PATH} aria-label="Sign in" title="Sign in" className="icon-button">
        <UserRound size={18} aria-hidden />
      </Link>
    );
  }

  return <AccountMenuButton name={user.name} email={user.email} isAdmin={isAdmin(user)} />;
}
