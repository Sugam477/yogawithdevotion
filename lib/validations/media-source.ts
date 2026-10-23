import { z } from "zod";
import { env } from "@/lib/env";

/**
 * An uploaded file, a file in /public ("/hero.mp4"), or empty for none. Links
 * to other sites are refused: next/image only serves hosts it is configured
 * for, so a pasted link would break the public page. Server-only (reads env).
 */
export const mediaSourceSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (source) =>
      source === "" ||
      (source.startsWith("/") && !source.startsWith("//")) ||
      (env.R2_PUBLIC_URL !== undefined && source.startsWith(`${env.R2_PUBLIC_URL.replace(/\/$/, "")}/`)),
    "Upload the file here, or use a path starting with /.",
  );
