import { db } from "@/lib/db";

/** The fields the app needs about the signed-in user. Never includes the password hash. */
const currentUserFields = {
  id: true,
  email: true,
  name: true,
  role: true,
} as const;

export async function getUserById(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: currentUserFields,
  });
}

export async function getUserByEmail(email: string) {
  return db.user.findUnique({
    where: { email },
    select: currentUserFields,
  });
}

/** For checking a password at sign-in only. Do not pass the result to a component. */
export async function getUserCredentialsByEmail(email: string) {
  return db.user.findUnique({
    where: { email },
    select: { id: true, email: true, name: true, passwordHash: true },
  });
}

export async function hasUserWithEmail(email: string) {
  const user = await db.user.findUnique({ where: { email }, select: { id: true } });
  return Boolean(user);
}

export async function createUserWithPassword(input: {
  name: string;
  email: string;
  passwordHash: string;
}) {
  return db.user.create({
    data: input,
    select: { id: true },
  });
}

/**
 * Google has already verified the email, so an existing account with the same
 * email is the same person: sign them into it rather than creating a second.
 */
export async function findOrCreateUserFromGoogle(input: {
  email: string;
  name: string | null;
}) {
  return db.user.upsert({
    where: { email: input.email },
    create: { email: input.email, name: input.name },
    update: {},
    select: { id: true },
  });
}
