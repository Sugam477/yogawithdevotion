import Image from "next/image";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { signInWithGoogle } from "@/lib/auth-actions";

/** Rendered only when Google credentials are configured — see isGoogleSignInEnabled. */
export function GoogleSignInButton() {
  return (
    <form action={signInWithGoogle}>
      <SubmitButton variant="outline" className="w-full">
        {/* Google's brand mark keeps its own colours (their branding rules), so it lives
            in /public rather than as hex values in this component. */}
        <Image src="/brand/google-g.svg" alt="" width={18} height={18} unoptimized />
        Continue with Google
      </SubmitButton>
    </form>
  );
}
