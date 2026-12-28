import { Router } from "express";
import {
  createTransaction,
  deleteTransaction,
  getTransaction,
  getTransactions,
  updateTransaction,
} from "./controllers.js";
import { authMiddleware } from "../../shared/middlewares/auth.js";
import { validate, validateParams } from "../../shared/middlewares/validate.js";
import { uuidSchema } from "../../shared/validation/common.schema.js";
import { createTransactionSchema, updateTransactionSchema } from "./validation.js";

const router = Router();

// Require a valid token for every transaction endpoint
router.use(authMiddleware);
router.get("/", getTransactions);
router.get("/:id", validateParams(uuidSchema), getTransaction);
router.post("/", validate(createTransactionSchema), createTransaction);
router.patch("/:id", validateParams(uuidSchema), validate(updateTransactionSchema), updateTransaction);
router.delete("/:id", validateParams(uuidSchema), deleteTransaction);

export default router;
