import { z } from "zod";

const BYTES_PER_MEGABYTE = 1024 * 1024;

/** What the admin may upload, per kind. Anything else is refused before an upload URL exists. */
export const mediaUploadRules = {
  image: {
    folder: "images",
    maximumSizeInBytes: 10 * BYTES_PER_MEGABYTE,
    extensionsByContentType: {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/avif": "avif",
    },
  },
  // Short, silent marketing loops only (the hero background). Course videos go to Bunny.
  video: {
    folder: "videos",
    maximumSizeInBytes: 60 * BYTES_PER_MEGABYTE,
    extensionsByContentType: {
      "video/mp4": "mp4",
      "video/webm": "webm",
    },
  },
} as const;

export type MediaKind = keyof typeof mediaUploadRules;

export const mediaUploadRequestSchema = z
  .object({
    kind: z.enum(["image", "video"]),
    contentType: z.string().max(100),
    sizeInBytes: z.number().int().positive(),
  })
  .superRefine((request, context) => {
    const rules = mediaUploadRules[request.kind];
    if (!Object.hasOwn(rules.extensionsByContentType, request.contentType)) {
      const allowedTypes = Object.values(rules.extensionsByContentType).join(", ");
      context.addIssue({
        code: "custom",
        path: ["contentType"],
        message: `That file type isn't supported. Use ${allowedTypes}.`,
      });
    }
    if (request.sizeInBytes > rules.maximumSizeInBytes) {
      context.addIssue({
        code: "custom",
        path: ["sizeInBytes"],
        message: `That file is too large. The limit is ${rules.maximumSizeInBytes / BYTES_PER_MEGABYTE} MB.`,
      });
    }
  });

export type MediaUploadRequest = z.infer<typeof mediaUploadRequestSchema>;
