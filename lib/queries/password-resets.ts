import { db } from "@/lib/db";

/** Replaces any earlier unused link, so only the newest email works. */
export async function createPasswordResetToken(input: { userId: string; tokenHash: string; expiresAt: Date }) {
  await db.$transaction([
    db.passwordResetToken.deleteMany({ where: { userId: input.userId, usedAt: null } }),
    db.passwordResetToken.create({ data: input, select: { id: true } }),
  ]);
}

/** The user a still-valid token belongs to, or null if it is unknown, used or expired. */
export async function getValidPasswordResetToken(tokenHash: string) {
  return db.passwordResetToken.findFirst({
    where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
    select: { id: true, userId: true },
  });
}

/**
 * Uses the token and sets the new password in one transaction. Marking the
 * token used is conditional, so two submits racing with one link can't both win.
 */
export async function redeemPasswordResetToken(tokenHash: string, newPasswordHash: string): Promise<boolean> {
  return db.$transaction(async (transaction) => {
    const token = await transaction.passwordResetToken.findFirst({
      where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
      select: { id: true, userId: true },
    });
    if (!token) return false;

    const { count } = await transaction.passwordResetToken.updateMany({
      where: { id: token.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (count !== 1) return false;

    // Signs out every device: sessions from before this change stop working.
    await transaction.user.update({
      where: { id: token.userId },
      data: { passwordHash: newPasswordHash, passwordChangedAt: new Date() },
    });
    // Any other links still waiting in the inbox stop working too.
    await transaction.passwordResetToken.deleteMany({ where: { userId: token.userId, usedAt: null } });
    return true;
  });
}

export async function deleteExpiredPasswordResetTokens() {
  await db.passwordResetToken.deleteMany({ where: { expiresAt: { lt: new Date() } } });
}
