import { z } from "zod";

// Validate user creation and partial-update payloads

export const createUserSchema = z.object({
  email: z.email().trim().toLowerCase(),
  name: z.string().trim().min(2).max(100),
  birthDate: z.iso.date(),
  password: z.string().min(8).max(72),
  isAdmin: z.boolean().optional(),
});

export const updateUserSchema = z
  .object({
    email: z.email().trim().toLowerCase().optional(),
    name: z.string().trim().min(2).max(100).optional(),
    birthDate: z.iso.date().optional(),
    password: z.string().min(8).max(72).optional(),
    isAdmin: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "You must provide at least one field",
  });
