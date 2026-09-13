import express from "express";
import { dashboard, statistics } from "../controllers/adminController.js";
import { authenticate, authorize } from "../middleware/auth.js";

export const adminRoutes = express.Router();

adminRoutes.use(authenticate, authorize("admin"));
adminRoutes.get("/dashboard", dashboard);
adminRoutes.get("/statistics", statistics);
