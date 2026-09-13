import express from "express";
import { createEmission, emissionsForCompany, listEmissions } from "../controllers/emissionController.js";
import { authenticate } from "../middleware/auth.js";
import { validateRequest } from "../middleware/errorHandler.js";
import { emissionValidator } from "../validators/emissionValidators.js";

export const emissionRoutes = express.Router();

emissionRoutes.use(authenticate);
emissionRoutes.post("/", emissionValidator, validateRequest, createEmission);
emissionRoutes.get("/", listEmissions);
emissionRoutes.get("/:companyId", emissionsForCompany);
