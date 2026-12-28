import { Router } from "express";
import { createUser, deleteUser, getUser, getUsers, updateUser } from "./controllers.js";
import { adminMiddleware, authMiddleware } from "../../shared/middlewares/auth.js";
import { validate, validateParams } from "../../shared/middlewares/validate.js";
import { uuidSchema } from "../../shared/validation/common.schema.js";
import { createUserSchema, updateUserSchema } from "./validation.js";

const router = Router();

// Restrict user management to authenticated administrators
router.use(authMiddleware, adminMiddleware);
router.get("/", getUsers);
router.get("/:id", validateParams(uuidSchema), getUser);
router.post("/", validate(createUserSchema), createUser);
router.patch("/:id", validateParams(uuidSchema), validate(updateUserSchema), updateUser);
router.delete("/:id", validateParams(uuidSchema), deleteUser);

export default router;
