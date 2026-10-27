"use server";

import { requireAdmin } from "@/lib/entitlements";
import { isMediaUploadEnabled } from "@/lib/env";
import {
  createMediaStorageKey,
  createMediaUploadUrl,
  getPublicMediaUrl,
} from "@/lib/storage";
import { mediaUploadRequestSchema, mediaUploadRules } from "@/lib/validations/media";

export type CreateMediaUploadResult =
  | { status: "ready"; uploadUrl: string; publicUrl: string }
  | { status: "rejected"; message: string };

/**
 * Step one of an upload: the server checks who is asking and what they want to
 * upload, then hands back a URL the browser sends the file to directly. The
 * file never passes through this server (CONVENTIONS.md §13).
 */
export async function createMediaUploadAction(request: unknown): Promise<CreateMediaUploadResult> {
  await requireAdmin();
  if (!isMediaUploadEnabled) {
    return { status: "rejected", message: "Uploads aren't set up yet. Paste a link instead." };
  }

  const parsedRequest = mediaUploadRequestSchema.safeParse(request);
  if (!parsedRequest.success) {
    return { status: "rejected", message: parsedRequest.error.issues[0].message };
  }

  const { kind, contentType, sizeInBytes } = parsedRequest.data;
  const rules = mediaUploadRules[kind];
  const fileExtension = Object.entries(rules.extensionsByContentType).find(
    ([allowedContentType]) => allowedContentType === contentType,
  )?.[1];
  if (!fileExtension) return { status: "rejected", message: "That file type isn't supported." };

  const storageKey = createMediaStorageKey(rules.folder, fileExtension);

  return {
    status: "ready",
    uploadUrl: await createMediaUploadUrl({ storageKey, contentType, sizeInBytes }),
    publicUrl: getPublicMediaUrl(storageKey),
  };
}
