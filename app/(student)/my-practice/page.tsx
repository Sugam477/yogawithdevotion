import { UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import {
  ADMIN_HOME_PATH,
  isAdmin,
  requireSignedInUserOrRedirect,
} from "@/lib/entitlements";

const ACCOUNT_PATH = "/my-practice/account";

export const metadata: Metadata = {
  title: "My practice",
};

export default async function MyPracticePage() {
  // Checked here as well as in the layout: a layout does not re-run on every
  // navigation, so a page never relies on it alone.
  const user = await requireSignedInUserOrRedirect();

  return (
    <Container className="py-12 md:py-16">
      <Eyebrow className="mb-3">My practice</Eyebrow>
      <h1 className="font-display text-4xl text-ink md:text-5xl">
        Welcome{user.name ? `, ${user.name}` : ""}
      </h1>

      <Card className="mt-10 max-w-xl">
        <h2 className="text-lg font-bold text-ink">No courses yet</h2>
        <p className="mt-2 text-muted">
          Courses you join will appear here, with your progress through each one.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/#services">Explore ways to practise</ButtonLink>
          {isAdmin(user) && (
            <ButtonLink href={ADMIN_HOME_PATH} variant="outline">
              Go to admin
            </ButtonLink>
          )}
        </div>
      </Card>

      <Link
        href={ACCOUNT_PATH}
        className="mt-8 inline-flex min-h-11 items-center gap-2 font-semibold text-saffron-ink hover:underline"
      >
        <UserRound size={18} aria-hidden /> Your details and password
      </Link>
    </Container>
  );
}
