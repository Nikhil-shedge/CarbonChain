import { body } from "express-validator";

export const emissionValidator = [
  body("reportingPeriod").trim().notEmpty().withMessage("Reporting period is required"),
  body("electricityUsage").isFloat({ min: 0 }).withMessage("Electricity usage must be a non-negative number"),
  body("fuelUsage").isFloat({ min: 0 }).withMessage("Fuel usage must be a non-negative number")
];
