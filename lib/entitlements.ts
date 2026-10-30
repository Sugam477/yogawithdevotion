import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { auth } from "@/lib/auth";
import { getLessonAccessFields } from "@/lib/queries/lessons";
import { getPdfProgramFileFields } from "@/lib/queries/pdf-programs";
import { hasCompletedCoursePurchase, hasCompletedPdfProgramPurchase } from "@/lib/queries/purchases";
import {
  claimSessionBooking,
  getSessionBookingForScheduling,
  type ClaimResult,
} from "@/lib/queries/session-bookings";
import { getSessionTypeByCalEventSlug } from "@/lib/queries/session-types";
import { getSessionUserById, getUserById } from "@/lib/queries/users";
import { redirectPathSchema } from "@/lib/validations/auth";
import { recordIdSchema } from "@/lib/validations/course";

/*
 * Every access decision in the app lives in this file. If an access check
 * appears anywhere else, it is a bug.
 *
 * The session cookie only says who the user is. What they may do — their role,
 * what they own — is read from the database on every request.
 */

export const SIGN_IN_PATH = "/sign-in";
export const STUDENT_HOME_PATH = "/my-practice";
export const ADMIN_HOME_PATH = "/admin";

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getUserById>>>;

/**
 * The signed-in user, fresh from the database, or null. Wrapped in React's
 * cache so a layout and page in the same request share one lookup.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  // auth() may re-encrypt the session cookie, which draws random bytes; Cache
  // Components rejects that during prerendering, so mark this request-time first.
  await connection();
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return null;
  // A deleted user's cookie stays valid until it expires; this returns null for them.
  const user = await getSessionUserById(userId);
  if (!user) return null;
  // A password change signs out every session that signed in before it, so a
  // stolen session dies when the owner resets their password.
  const { passwordChangedAt, ...currentUser } = user;
  if (passwordChangedAt && (session?.signedInAt ?? 0) < passwordChangedAt.getTime()) return null;
  return currentUser;
});

export function isAdmin(user: CurrentUser): boolean {
  return user.role === "ADMIN";
}

/** For Server Actions and Route Handlers: throws, because there is no page to redirect. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user || !isAdmin(user)) throw new Error("UNAUTHORIZED");
  return user;
}

/** For Server Actions a signed-in person takes on their own account: throws, as there is no page to redirect. */
export async function requireSignedInUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

/** For student pages and layouts: sends signed-out visitors to sign in. */
export async function requireSignedInUserOrRedirect(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(SIGN_IN_PATH);
  return user;
}

/** For admin pages and layouts: signed-out visitors sign in, students go to their own area. */
export async function requireAdminOrRedirect(): Promise<CurrentUser> {
  const user = await requireSignedInUserOrRedirect();
  if (!isAdmin(user)) redirect(STUDENT_HOME_PATH);
  return user;
}

/** Where a user lands after signing in when nothing more specific was asked for. */
export function getHomePathFor(user: CurrentUser): string {
  return isAdmin(user) ? ADMIN_HOME_PATH : STUDENT_HOME_PATH;
}

/**
 * For the sign-in and create-account pages: someone already signed in goes
 * straight on, to the page they asked for or to their own home.
 */
export async function redirectIfSignedIn(callbackUrl: string | undefined): Promise<void> {
  const user = await getCurrentUser();
  if (user) redirect(callbackUrl ? redirectPathSchema.parse(callbackUrl) : getHomePathFor(user));
}

export async function ownsCourse(userId: string, courseId: string): Promise<boolean> {
  return hasCompletedCoursePurchase(userId, courseId);
}

export async function ownsPdfProgram(userId: string, pdfProgramId: string): Promise<boolean> {
  return hasCompletedPdfProgramPurchase(userId, pdfProgramId);
}

/**
 * The single rule that gates every paid lesson:
 * isAdmin || lesson.isPreview || ownsCourse(lesson.courseId).
 * Generate a signed video URL only after this returns allowed.
 */
export async function canWatchLesson(lessonId: string) {
  const lessonWithCourse = await getLessonAccessFields(lessonId);
  if (!lessonWithCourse) return { isAllowed: false as const };
  const { course, ...lesson } = lessonWithCourse;

  const user = await getCurrentUser();
  if (user && isAdmin(user)) return { isAllowed: true as const, lesson };
  // A draft course's lessons, previews included, are for the admin only.
  if (course.status !== "PUBLISHED") return { isAllowed: false as const };

  if (lesson.isPreview) return { isAllowed: true as const, lesson };
  if (!user) return { isAllowed: false as const };

  const isOwner = await ownsCourse(user.id, lesson.courseId);
  return isOwner
    ? { isAllowed: true as const, lesson }
    : { isAllowed: false as const };
}

/**
 * Whether the signed-in user can open every lesson of a course — to draw the
 * playlist as unlocked. Each lesson is still checked by canWatchLesson when opened.
 */
export async function canWatchWholeCourse(courseId: string): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;
  return isAdmin(user) || ownsCourse(user.id, courseId);
}

/**
 * Who may download a PDF program's file: isAdmin || ownsPdfProgram(userId, id).
 * A buyer keeps access even if the program is later unpublished — they paid for it.
 * Generate a signed download URL only after this returns allowed.
 */
export async function canDownloadPdfProgram(pdfProgramId: string) {
  const pdfProgram = await getPdfProgramFileFields(pdfProgramId);
  if (!pdfProgram?.fileStorageKey) return { isAllowed: false as const };

  const user = await getCurrentUser();
  if (!user) return { isAllowed: false as const };
  if (!isAdmin(user) && !(await ownsPdfProgram(user.id, pdfProgram.id))) return { isAllowed: false as const };

  return {
    isAllowed: true as const,
    pdfProgram: { slug: pdfProgram.slug, fileStorageKey: pdfProgram.fileStorageKey },
  };
}

/**
 * Who may open a paid session's booking page: only the student who paid for
 * it. Not even the admin — the calendar would book in their name. The admin
 * sees every paid session in Admin → Sessions instead.
 */
export async function canViewSessionBooking(sessionBookingId: string) {
  const parsedSessionBookingId = recordIdSchema.safeParse(sessionBookingId);
  if (!parsedSessionBookingId.success) return { isAllowed: false as const };

  const user = await getCurrentUser();
  if (!user) return { isAllowed: false as const };
  const sessionBooking = await getSessionBookingForScheduling(parsedSessionBookingId.data);
  if (!sessionBooking) return { isAllowed: false as const };
  if (sessionBooking.userId !== user.id) return { isAllowed: false as const };

  return { isAllowed: true as const, sessionBooking, user };
}

export type CalBookingDecision =
  | { verdict: "not-a-paid-session" }
  | { verdict: "allowed"; claimResult: Exclude<ClaimResult, "not-claimable"> }
  | { verdict: "unpaid" };

/**
 * The rule for every Cal.com booking (CLAUDE.md §5: payment first, never the browser):
 * a booking of a paid session's event type is allowed only if it carries the id
 * of a paid, not-yet-scheduled session of that same type — and it claims it,
 * once. Event types that aren't paid sessions (a free consultation) are left alone.
 */
export async function decideCalBooking(calBooking: {
  eventSlug: string;
  calBookingUid: string;
  startsAt: Date;
  sessionBookingId: string | null;
}): Promise<CalBookingDecision> {
  const sessionType = await getSessionTypeByCalEventSlug(calBooking.eventSlug);
  if (!sessionType) return { verdict: "not-a-paid-session" };

  const parsedSessionBookingId = recordIdSchema.safeParse(calBooking.sessionBookingId);
  if (!parsedSessionBookingId.success) return { verdict: "unpaid" };

  const claimResult = await claimSessionBooking({
    sessionBookingId: parsedSessionBookingId.data,
    sessionTypeId: sessionType.id,
    calBookingUid: calBooking.calBookingUid,
    startsAt: calBooking.startsAt,
  });
  return claimResult === "not-claimable" ? { verdict: "unpaid" } : { verdict: "allowed", claimResult };
}
