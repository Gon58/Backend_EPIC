import { Router } from "express";
import { createAccount, deleteAccount, getAccount, getAccounts, updateAccount } from "./controllers.js";
import { authMiddleware } from "../../shared/middlewares/auth.js";
import { validate, validateParams } from "../../shared/middlewares/validate.js";
import { uuidSchema } from "../../shared/validation/common.schema.js";
import { createAccountSchema, updateAccountSchema } from "./validation.js";

const router = Router();

// Require a valid token for every account endpoint
router.use(authMiddleware);
router.get("/", getAccounts);
router.get("/:id", validateParams(uuidSchema), getAccount);
router.post("/", validate(createAccountSchema), createAccount);
router.patch("/:id", validateParams(uuidSchema), validate(updateAccountSchema), updateAccount);
router.delete("/:id", validateParams(uuidSchema), deleteAccount);

export default router;
