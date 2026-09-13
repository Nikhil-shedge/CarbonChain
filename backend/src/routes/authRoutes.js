import express from "express";
import { login, logout, me, register } from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";
import { validateRequest } from "../middleware/errorHandler.js";
import { loginLimiter } from "../middleware/rateLimit.js";
import { loginValidator, registerValidator } from "../validators/authValidators.js";

export const authRoutes = express.Router();

authRoutes.post("/register", registerValidator, validateRequest, register);
authRoutes.post("/login", loginLimiter, loginValidator, validateRequest, login);
authRoutes.get("/me", authenticate, me);
authRoutes.post("/logout", authenticate, logout);
