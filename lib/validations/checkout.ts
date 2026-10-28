import { z } from "zod";
import { recordIdSchema } from "@/lib/validations/course";

export const checkoutRequestSchema = z.object({
  productType: z.enum(["course", "pdf-program", "session"]),
  productId: recordIdSchema,
});

export type CheckoutProductType = z.infer<typeof checkoutRequestSchema>["productType"];
