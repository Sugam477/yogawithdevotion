"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import {
  contentBlockDefinitions,
  getContentBlockDefinition,
  type ContentBlockKey,
} from "@/lib/content/blocks";
import { requireAdmin } from "@/lib/entitlements";
import { getContentBlockCacheTag, saveContentBlock } from "@/lib/queries/content-blocks";

export type SaveContentBlockResult =
  | { status: "saved" }
  | {
      status: "invalid";
      message: string;
      /** Keyed by dotted path, e.g. "items.2.title", matching the form's field paths. */
      fieldErrors: Record<string, string[]>;
    };

const contentBlockKeySchema = z.custom<ContentBlockKey>(
  (key) => typeof key === "string" && Object.hasOwn(contentBlockDefinitions, key),
  "Unknown content block.",
);

function groupErrorsByPath(issues: z.core.$ZodIssue[]): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of issues) {
    const path = issue.path.join(".");
    fieldErrors[path] = [...(fieldErrors[path] ?? []), issue.message];
  }
  return fieldErrors;
}

/**
 * Saves one content block from the admin. A Server Action is a public
 * endpoint, so it authorises and validates itself rather than trusting the page.
 */
export async function saveContentBlockAction(
  key: unknown,
  value: unknown,
): Promise<SaveContentBlockResult> {
  await requireAdmin();
  const blockKey = contentBlockKeySchema.parse(key);

  const parsedValue = getContentBlockDefinition(blockKey).schema.safeParse(value);
  if (!parsedValue.success) {
    return {
      status: "invalid",
      message: "Some fields need attention before this can be saved.",
      fieldErrors: groupErrorsByPath(parsedValue.error.issues),
    };
  }

  await saveContentBlock(blockKey, parsedValue.data);
  // Expires the cached block immediately, so the public page shows the edit
  // on the next visit rather than after a stale period.
  updateTag(getContentBlockCacheTag(blockKey));
  return { status: "saved" };
}
