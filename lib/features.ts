/*
 * Parts of the site that are built but switched off until the teacher wants
 * them. Set one to true and everything comes back together: its public pages,
 * footer link, sitemap entries, checkout and admin screens. The code, database
 * tables and content stay as they are while it is off.
 *
 * scripts/qa/audit.mjs reads these two lines, so keep the `name: boolean,` shape.
 */
export const features = {
  pdfPrograms: false,
  studioEssentials: false,
} as const;
