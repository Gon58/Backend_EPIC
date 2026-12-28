import { z } from "zod";

// Reuse UUID validation for entity IDs in route parameters
export const uuidSchema = z.object({
  id: z.uuid(),
});
