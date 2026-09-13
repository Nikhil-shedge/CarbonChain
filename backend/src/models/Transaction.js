import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    blockchainTransactionHash: { type: String, required: true, unique: true },
    blockNumber: { type: Number },
    buyerWallet: { type: String, trim: true, lowercase: true },
    sellerWallet: { type: String, trim: true, lowercase: true },
    buyerCompanyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company" },
    sellerCompanyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company" },
    creditAmount: { type: Number, required: true },
    pricePerCredit: { type: String, required: true },
    totalPrice: { type: String, required: true },
    listingId: { type: String },
    status: { type: String, enum: ["PENDING", "CONFIRMED", "FAILED"], default: "CONFIRMED" },
    timestamp: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export const Transaction = mongoose.model("Transaction", transactionSchema);
