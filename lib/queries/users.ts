import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

export const ADMIN_STUDENTS_PAGE_SIZE = 25;
const STUDENT_PURCHASE_HISTORY_LIMIT = 50;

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

/** For checking the session only: includes when the password last changed. */
export async function getSessionUserById(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: { ...currentUserFields, passwordChangedAt: true },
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
  whatsapp: string | null;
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

/** What the account page shows and edits. `hasPassword` is false for Google-only accounts. */
export async function getAccountDetails(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, whatsapp: true, passwordHash: true },
  });
  if (!user) return null;
  const { passwordHash, ...details } = user;
  return { ...details, hasPassword: passwordHash !== null };
}

/** For checking the current password only. Do not pass the result to a component. */
export async function getUserPasswordHash(userId: string) {
  const user = await db.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  return user?.passwordHash ?? null;
}

export async function updateUserProfile(userId: string, profile: { name: string; whatsapp: string | null }) {
  await db.user.update({ where: { id: userId }, data: profile });
}

export async function updateUserPasswordHash(userId: string, passwordHash: string) {
  await db.user.update({ where: { id: userId }, data: { passwordHash, passwordChangedAt: new Date() } });
}

/** "buyers" have at least one completed purchase; "not-bought" have an account but nothing paid for yet. */
export type StudentFilter = "all" | "buyers" | "not-bought";

function getStudentsWhere(searchText: string, studentFilter: StudentFilter): Prisma.UserWhereInput {
  const completedPurchase = { some: { status: "COMPLETED" } } as const;
  return {
    ...(searchText && {
      OR: [
        { email: { contains: searchText, mode: "insensitive" } },
        { name: { contains: searchText, mode: "insensitive" } },
        { whatsapp: { contains: searchText } },
      ],
    }),
    ...(studentFilter === "buyers" && { purchases: completedPurchase }),
    ...(studentFilter === "not-bought" && { role: "STUDENT", NOT: { purchases: completedPurchase } }),
  };
}

/** Newest first. `searchText` matches part of the name, email or WhatsApp number (name and email ignore case). */
export async function getStudentsForAdmin(pageNumber: number, searchText: string, studentFilter: StudentFilter) {
  const where = getStudentsWhere(searchText, studentFilter);

  const [students, totalStudentCount] = await db.$transaction([
    db.user.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (pageNumber - 1) * ADMIN_STUDENTS_PAGE_SIZE,
      take: ADMIN_STUDENTS_PAGE_SIZE,
      select: {
        id: true,
        name: true,
        email: true,
        whatsapp: true,
        role: true,
        createdAt: true,
        _count: { select: { purchases: { where: { status: "COMPLETED" } } } },
      },
    }),
    db.user.count({ where }),
  ]);
  return {
    students,
    totalStudentCount,
    pageCount: Math.max(1, Math.ceil(totalStudentCount / ADMIN_STUDENTS_PAGE_SIZE)),
  };
}

const STUDENT_EXPORT_BATCH_SIZE = 1000;

/**
 * Every matching student's contact details, newest first, for the admin's CSV
 * download. Read in batches by cursor so a large list never sits in memory at once.
 */
export async function* getStudentContactBatchesForExport(searchText: string, studentFilter: StudentFilter) {
  const where = getStudentsWhere(searchText, studentFilter);
  let cursorId: string | undefined;
  while (true) {
    const batch = await db.user.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: STUDENT_EXPORT_BATCH_SIZE,
      ...(cursorId && { cursor: { id: cursorId }, skip: 1 }),
      select: {
        id: true,
        name: true,
        email: true,
        whatsapp: true,
        createdAt: true,
        _count: { select: { purchases: { where: { status: "COMPLETED" } } } },
      },
    });
    if (batch.length === 0) return;
    yield batch;
    if (batch.length < STUDENT_EXPORT_BATCH_SIZE) return;
    cursorId = batch[batch.length - 1].id;
  }
}

/** One student with their purchases, newest first, in a single query. */
export async function getStudentForAdmin(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      whatsapp: true,
      role: true,
      createdAt: true,
      purchases: {
        orderBy: { createdAt: "desc" },
        take: STUDENT_PURCHASE_HISTORY_LIMIT,
        select: {
          id: true,
          amountInSmallestUnit: true,
          currency: true,
          provider: true,
          status: true,
          createdAt: true,
          course: { select: { id: true, title: true } },
          pdfProgram: { select: { id: true, title: true } },
          sessionType: { select: { title: true } },
        },
      },
    },
  });
}

/** The overview's sign-up count. Students only: the admin's own account isn't a sign-up. */
export async function countStudentsJoinedSince(since: Date) {
  return db.user.count({ where: { role: "STUDENT", createdAt: { gte: since } } });
}

/** Students with an account but no completed purchase: people to say hello to. */
export async function countStudentsWithoutPurchase() {
  return db.user.count({
    where: { role: "STUDENT", NOT: { purchases: { some: { status: "COMPLETED" } } } },
  });
}

/** The overview's "New sign-ups" list. */
export async function getNewestStudents(limit: number) {
  return db.user.findMany({
    where: { role: "STUDENT" },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit,
    select: { id: true, name: true, email: true, whatsapp: true, createdAt: true },
  });
}
