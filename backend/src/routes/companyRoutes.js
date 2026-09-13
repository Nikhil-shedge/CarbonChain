import express from "express";
import {
  getCompany,
  listCompanies,
  rejectCompany,
  updateCompany,
  verifyCompany
} from "../controllers/companyController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validateRequest } from "../middleware/errorHandler.js";
import { companyUpdateValidator, decisionValidator } from "../validators/companyValidators.js";

export const companyRoutes = express.Router();

companyRoutes.use(authenticate);
companyRoutes.get("/", authorize("admin"), listCompanies);
companyRoutes.get("/:id", getCompany);
companyRoutes.put("/:id", companyUpdateValidator, validateRequest, updateCompany);
companyRoutes.patch("/:id/verify", authorize("admin"), decisionValidator, validateRequest, verifyCompany);
companyRoutes.patch("/:id/reject", authorize("admin"), decisionValidator, validateRequest, rejectCompany);
