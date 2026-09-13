import express from "express";
import { getTransaction, listTransactions } from "../controllers/transactionController.js";
import { authenticate } from "../middleware/auth.js";

export const transactionRoutes = express.Router();

transactionRoutes.use(authenticate);
transactionRoutes.get("/", listTransactions);
transactionRoutes.get("/:id", getTransaction);
