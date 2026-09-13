import express from "express";
import {
  cancelListingIndex,
  createListingIndex,
  getListing,
  indexPurchase,
  listListings
} from "../controllers/marketplaceController.js";
import { authenticate, requireVerifiedCompany } from "../middleware/auth.js";
import { validateRequest } from "../middleware/errorHandler.js";
import { listingValidator, purchaseIndexValidator } from "../validators/marketplaceValidators.js";

export const marketplaceRoutes = express.Router();

marketplaceRoutes.get("/", authenticate, listListings);
marketplaceRoutes.get("/:id", authenticate, getListing);
marketplaceRoutes.post("/", authenticate, requireVerifiedCompany, listingValidator, validateRequest, createListingIndex);
marketplaceRoutes.post("/transactions", authenticate, requireVerifiedCompany, purchaseIndexValidator, validateRequest, indexPurchase);
marketplaceRoutes.patch("/:id/cancel", authenticate, requireVerifiedCompany, cancelListingIndex);
