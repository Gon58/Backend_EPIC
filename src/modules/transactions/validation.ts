import { z } from "zod";

// Validate transaction creation and partial-update payloads
export const createTransactionSchema = z.object({
  userId: z.uuid(),
  accountId: z.uuid(),
  categoryId: z.uuid(),
  type: z.enum(["INCOME", "EXPENSE"]),
  description: z.string().trim().max(500).nullable().optional(),
  amount: z.coerce.number().finite().positive(),
  date: z.iso.date(),
});

export const updateTransactionSchema = z
  .object({
    accountId: z.uuid().optional(),
    categoryId: z.uuid().optional(),
    type: z.enum(["INCOME", "EXPENSE"]).optional(),
    description: z.string().trim().max(500).nullable().optional(),
    amount: z.coerce.number().finite().positive().optional(),
    date: z.iso.date().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "You must provide at least one field",
  });
