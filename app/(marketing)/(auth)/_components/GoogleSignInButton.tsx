import { Button } from "@/components/ui/Button";
import { signInWithGoogle } from "@/lib/auth-actions";

/** Rendered only when Google credentials are configured — see isGoogleSignInEnabled. */
export function GoogleSignInButton() {
  return (
    <form action={signInWithGoogle}>
      <Button type="submit" variant="outline" className="w-full">
        Continue with Google
      </Button>
    </form>
  );
}
