import mongoose from "mongoose";

const listingSchema = new mongoose.Schema(
  {
    sellerCompanyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
    sellerWalletAddress: { type: String, required: true, trim: true, lowercase: true },
    blockchainListingId: { type: String, required: true, unique: true },
    quantity: { type: Number, required: true, min: 1 },
    remainingQuantity: { type: Number, required: true, min: 0 },
    pricePerCredit: { type: String, required: true },
    status: { type: String, enum: ["ACTIVE", "PARTIAL", "SOLD", "CANCELLED"], default: "ACTIVE" },
    transactionHash: { type: String, required: true }
  },
  { timestamps: true }
);

export const MarketplaceListing = mongoose.model("MarketplaceListing", listingSchema);
