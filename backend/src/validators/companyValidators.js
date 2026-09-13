import { body } from "express-validator";

export const companyUpdateValidator = [
  body("industry").optional().trim().notEmpty().withMessage("Industry cannot be empty"),
  body("contactEmail").optional().normalizeEmail().isEmail().withMessage("Valid contact email is required"),
  body("contactPhone").optional().trim(),
  body("address").optional().trim()
];

export const decisionValidator = [
  body("notes").optional().trim().isLength({ max: 500 }).withMessage("Notes must be 500 characters or less")
];
