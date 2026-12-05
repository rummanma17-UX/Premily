import { Router, type Router as RouterType } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { login, logout, me, register } from "./auth.controller.js";

export const authRouter: RouterType = Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.post("/logout", requireAuth, logout);
authRouter.get("/me", requireAuth, me);
