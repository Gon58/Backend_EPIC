import { Router } from "express";
import { login, register } from "./controllers.js";
import { validate } from "../../shared/middlewares/validate.js";
import { loginSchema, registerSchema } from "./validation.js";

const authRouter = Router();

// Keep registration and login public; validate each payload before its controller
authRouter.post("/register", validate(registerSchema), register);
authRouter.post("/login", validate(loginSchema), login);

export default authRouter;