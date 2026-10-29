import { z } from "zod";

/** The admin students list's filters, read from the URL by the page and the CSV download alike. */
export const studentSearchTextSchema = z.string().trim().max(100).catch("");
export const studentFilterSchema = z.enum(["all", "buyers", "not-bought"]).catch("all");
