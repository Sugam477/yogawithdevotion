import { cacheLife, cacheTag } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import {
  getContentBlockDefinition,
  type ContentBlockKey,
  type ContentBlockValue,
} from "@/lib/content/blocks";
import { db } from "@/lib/db";

/** Saving a block expires this tag, so the pages showing it re-render with the new copy. */
export function getContentBlockCacheTag(key: ContentBlockKey): string {
  return `content-block:${key}`;
}

/**
 * The saved value of a block, or its default if the admin has not saved it yet.
 * Cached until the block is next saved, so public pages stay static.
 */
export async function getContentBlock<Key extends ContentBlockKey>(
  key: Key,
): Promise<ContentBlockValue<Key>> {
  "use cache";
  cacheLife("max");
  cacheTag(getContentBlockCacheTag(key));

  const definition = getContentBlockDefinition(key);
  const savedBlock = await db.contentBlock.findUnique({
    where: { key },
    select: { value: true },
  });
  if (!savedBlock) return definition.defaultValue;

  const parsedValue = definition.schema.safeParse(savedBlock.value);
  if (!parsedValue.success) {
    // A row that no longer matches its schema (e.g. after a schema change)
    // must not break the page; the default shows until it is saved again.
    console.error(`Content block "${key}" failed validation; showing its default.`);
    return definition.defaultValue;
  }
  return parsedValue.data;
}

/** Callers must validate `value` against the block's schema and authorise first. */
export async function saveContentBlock<Key extends ContentBlockKey>(
  key: Key,
  value: ContentBlockValue<Key>,
) {
  const jsonValue = value as Prisma.InputJsonValue;
  await db.contentBlock.upsert({
    where: { key },
    create: { key, value: jsonValue },
    update: { value: jsonValue },
  });
}
