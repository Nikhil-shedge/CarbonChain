import { Company } from "../models/Company.js";
import { MarketplaceListing } from "../models/MarketplaceListing.js";
import { Transaction } from "../models/Transaction.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listListings = asyncHandler(async (req, res) => {
  const query = {};
  if (req.query.status) {
    query.status = req.query.status;
  }
  if (req.query.search) {
    const matchingCompanies = await Company.find({
      companyName: { $regex: req.query.search, $options: "i" }
    }).select("_id");
    query.sellerCompanyId = { $in: matchingCompanies.map((company) => company._id) };
  }

  const listings = await MarketplaceListing.find(query).populate("sellerCompanyId").sort({ createdAt: -1 });
  res.json({ success: true, listings });
});

export const getListing = asyncHandler(async (req, res) => {
  const listing = await MarketplaceListing.findById(req.params.id).populate("sellerCompanyId");
  if (!listing) {
    throw new ApiError(404, "Listing not found", "LISTING_NOT_FOUND");
  }
  res.json({ success: true, listing });
});

export const createListingIndex = asyncHandler(async (req, res) => {
  const company = req.user.companyId;
  const listing = await MarketplaceListing.create({
    sellerCompanyId: company._id,
    sellerWalletAddress: company.walletAddress,
    blockchainListingId: req.body.blockchainListingId,
    quantity: req.body.quantity,
    remainingQuantity: req.body.remainingQuantity ?? req.body.quantity,
    pricePerCredit: req.body.pricePerCredit,
    transactionHash: req.body.transactionHash,
    status: "ACTIVE"
  });

  res.status(201).json({ success: true, listing });
});

export const cancelListingIndex = asyncHandler(async (req, res) => {
  const listing = await MarketplaceListing.findById(req.params.id);
  if (!listing) {
    throw new ApiError(404, "Listing not found", "LISTING_NOT_FOUND");
  }
  if (req.user.role !== "admin" && listing.sellerCompanyId.toString() !== req.user.companyId?._id.toString()) {
    throw new ApiError(403, "Only the seller can cancel this listing", "FORBIDDEN");
  }

  listing.status = "CANCELLED";
  await listing.save();
  res.json({ success: true, listing });
});

export const indexPurchase = asyncHandler(async (req, res) => {
  const listing = await MarketplaceListing.findOne({ blockchainListingId: req.body.listingId });
  if (!listing) {
    throw new ApiError(404, "Listing metadata not found", "LISTING_NOT_FOUND");
  }

  const buyer = await Company.findOne({ walletAddress: req.body.buyerWallet.toLowerCase() });
  const seller = await Company.findOne({ walletAddress: req.body.sellerWallet.toLowerCase() });

  listing.remainingQuantity = Math.max(0, listing.remainingQuantity - Number(req.body.creditAmount));
  listing.status = listing.remainingQuantity === 0 ? "SOLD" : "PARTIAL";
  await listing.save();

  const transaction = await Transaction.create({
    blockchainTransactionHash: req.body.blockchainTransactionHash,
    blockNumber: req.body.blockNumber,
    buyerWallet: req.body.buyerWallet,
    sellerWallet: req.body.sellerWallet,
    buyerCompanyId: buyer?._id,
    sellerCompanyId: seller?._id || listing.sellerCompanyId,
    creditAmount: req.body.creditAmount,
    pricePerCredit: req.body.pricePerCredit,
    totalPrice: req.body.totalPrice,
    listingId: req.body.listingId,
    status: "CONFIRMED"
  });

  res.status(201).json({ success: true, listing, transaction });
});
