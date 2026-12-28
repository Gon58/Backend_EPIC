import type { NextFunction, Request, Response } from "express";
import { ZodError, type ZodType } from "zod";

// Validate the request body and replace it with Zod's parsed data
export const validate =
  (schema: ZodType) =>
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Invalid data",
        errors: result.error.issues,
      });
    }

    req.body = result.data;
    next();
  };

// Validate route parameters, such as entity IDs
export const validateParams =
  (schema: ZodType) =>
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      const error = result.error as ZodError;
      return res.status(400).json({
        message: "Invalid parameters",
        errors: error.issues,
      });
    }

    next();
  };
