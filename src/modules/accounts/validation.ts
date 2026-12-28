import { z } from "zod";

// Validate account creation and partial-update payloads
export const createAccountSchema = z.object({
  name: z.string().trim().min(1).max(100),
  type: z.enum(["BANK", "SAVINGS", "CREDIT_CARD", "BROKER"]),
  balance: z.coerce.number().finite().optional(),
  userId: z.uuid(),
});

export const updateAccountSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    type: z.enum(["BANK", "SAVINGS", "CREDIT_CARD", "BROKER"]).optional(),
    balance: z.coerce.number().finite().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "You must provide at least one field",
  });
