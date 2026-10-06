import express from "express";
import {
  login,
  logout,
  me,
  register,
  sendCompanyOtp,
  verifyAdminOtp,
  verifyCompanyOtp
} from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";
import { validateRequest } from "../middleware/errorHandler.js";
import {
  loginLimiter,
  otpSendLimiter,
  otpVerifyLimiter
} from "../middleware/rateLimit.js";
import {
  loginValidator,
  registerValidator,
  sendOtpValidator,
  verifyOtpValidator
} from "../validators/authValidators.js";

export const authRoutes = express.Router();

authRoutes.post(
  "/register",
  registerValidator,
  validateRequest,
  register
);

authRoutes.post(
  "/login",
  loginLimiter,
  loginValidator,
  validateRequest,
  login
);

authRoutes.post(
  "/company/send-otp",
  otpSendLimiter,
  sendOtpValidator,
  validateRequest,
  sendCompanyOtp
);

authRoutes.post(
  "/admin/verify-otp",
  otpVerifyLimiter,
  verifyOtpValidator,
  validateRequest,
  verifyAdminOtp
);

authRoutes.post(
  "/company/verify-otp",
  otpVerifyLimiter,
  verifyOtpValidator,
  validateRequest,
  verifyCompanyOtp
);

authRoutes.get("/me", authenticate, me);

authRoutes.post("/logout", authenticate, logout);