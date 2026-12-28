import { Router } from "express";
import { createCategory, deleteCategory, getCategories, getCategory, updateCategory } from "./controllers.js";
import { authMiddleware } from "../../shared/middlewares/auth.js";
import { validate, validateParams } from "../../shared/middlewares/validate.js";
import { uuidSchema } from "../../shared/validation/common.schema.js";
import { createCategorySchema, updateCategorySchema } from "./validation.js";

const router = Router();

// Require a valid token for every category endpoint
router.use(authMiddleware);
router.get("/", getCategories);
router.get("/:id", validateParams(uuidSchema), getCategory);
router.post("/", validate(createCategorySchema), createCategory);
router.patch("/:id", validateParams(uuidSchema), validate(updateCategorySchema), updateCategory);
router.delete("/:id", validateParams(uuidSchema), deleteCategory);

export default router;
