import { body } from "express-validator";
import { ethers } from "ethers";

export const registerValidator = [
  body("companyName").trim().isLength({ min: 2 }).withMessage("Company name is required"),
  body("email").normalizeEmail().isEmail().withMessage("A valid email is required"),
  body("password")
    .isStrongPassword({ minLength: 8, minSymbols: 1, minNumbers: 1, minUppercase: 1 })
    .withMessage("Password must be at least 8 characters and include uppercase, number, and symbol"),
  body("industry").trim().notEmpty().withMessage("Industry is required"),
  body("contactEmail").normalizeEmail().isEmail().withMessage("A valid contact email is required"),
  body("walletAddress").custom((value) => ethers.isAddress(value)).withMessage("Valid Ethereum wallet address is required")
];

export const loginValidator = [
  body("email").normalizeEmail().isEmail().withMessage("A valid email is required"),
  body("password").notEmpty().withMessage("Password is required")
];
export const sendOtpValidator = [
  body("email")
    .normalizeEmail()
    .isEmail()
    .withMessage("A valid email is required")
];

export const verifyOtpValidator = [
  body("challengeId")
    .trim()
    .notEmpty()
    .withMessage("OTP challenge is required"),

  body("otp")
    .trim()
    .matches(/^\d{6}$/)
    .withMessage("OTP must be a 6-digit number")
];