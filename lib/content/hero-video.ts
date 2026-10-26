/*
 * Hero video shapes. In their own file because the admin's hero editor (a
 * client component) needs them, and lib/validations/content.ts is server-only
 * (it reads env through media-source.ts).
 */

export const HERO_VIDEO_ORIENTATIONS = ["landscape", "portrait"] as const;
export type HeroVideoOrientation = (typeof HERO_VIDEO_ORIENTATIONS)[number];
