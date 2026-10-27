"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/lib/admin-forms";
import { canWatchLesson, requireSignedInUser } from "@/lib/entitlements";
import { setLessonCompleted } from "@/lib/queries/progress";
import { recordIdSchema } from "@/lib/validations/course";

/** Marks a lesson done or not done for the signed-in student — only a lesson they may watch. */
export async function setLessonCompletedAction(
  lessonId: string,
  isCompleted: boolean,
): Promise<ActionResult> {
  const user = await requireSignedInUser();
  const validLessonId = recordIdSchema.parse(lessonId);
  const shouldComplete = z.boolean().parse(isCompleted);

  const access = await canWatchLesson(validLessonId);
  if (!access.isAllowed) return { errorMessage: "This lesson isn't available to you." };

  await setLessonCompleted(user.id, validLessonId, shouldComplete);
  refresh();
  return {};
}
