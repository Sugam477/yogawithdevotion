import { createHash } from "node:crypto";
import { getValidPasswordResetToken } from "@/lib/queries/password-resets";
import { passwordResetTokenSchema } from "@/lib/validations/auth";

/** Reset tokens are stored only as this hash, so a database leak can't reset anyone's password. */
export function hashPasswordResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Whether a reset link can still be used, so the page shows the form or a "link expired" message. */
export async function isPasswordResetLinkValid(token: string): Promise<boolean> {
  if (!passwordResetTokenSchema.safeParse(token).success) return false;
  return Boolean(await getValidPasswordResetToken(hashPasswordResetToken(token)));
}
