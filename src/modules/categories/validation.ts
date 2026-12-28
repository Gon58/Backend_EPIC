import { z } from "zod";

// Validate category creation and partial-update payloads
export const createCategorySchema = z.object({
  userId: z.uuid(),
  name: z.string().trim().min(1).max(100),
  type: z.enum(["INCOME", "EXPENSE"]),
  color: z.string().trim().max(20).nullable().optional(),
  icon: z.string().trim().max(100).nullable().optional(),
});

export const updateCategorySchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    type: z.enum(["INCOME", "EXPENSE"]).optional(),
    color: z.string().trim().max(20).nullable().optional(),
    icon: z.string().trim().max(100).nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "You must provide at least one field",
  });
