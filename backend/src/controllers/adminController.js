import { Company } from "../models/Company.js";
import { MarketplaceListing } from "../models/MarketplaceListing.js";
import { Transaction } from "../models/Transaction.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { readPlatformTotals } from "../services/blockchainService.js";

export const dashboard = asyncHandler(async (_req, res) => {
  const [totalCompanies, verifiedCompanies, pendingCompanies, activeListings, totalTransactions, chainTotals] =
    await Promise.all([
      Company.countDocuments(),
      Company.countDocuments({ verificationStatus: "VERIFIED" }),
      Company.countDocuments({ verificationStatus: "PENDING" }),
      MarketplaceListing.countDocuments({ status: { $in: ["ACTIVE", "PARTIAL"] } }),
      Transaction.countDocuments({ status: "CONFIRMED" }),
      readPlatformTotals()
    ]);

  res.json({
    success: true,
    statistics: {
      totalCompanies,
      verifiedCompanies,
      pendingCompanies,
      activeListings,
      totalTransactions,
      ...chainTotals
    }
  });
});

export const statistics = dashboard;
