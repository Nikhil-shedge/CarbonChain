import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    industry: { type: String, required: true, trim: true },
    contactEmail: { type: String, required: true, trim: true, lowercase: true },
    contactPhone: { type: String, trim: true },
    address: { type: String, trim: true },
    walletAddress: { type: String, required: true, unique: true, trim: true, lowercase: true },
    verificationStatus: {
      type: String,
      enum: ["PENDING", "VERIFIED", "REJECTED"],
      default: "PENDING"
    },
    verificationNotes: { type: String, trim: true }
  },
  { timestamps: true }
);

export const Company = mongoose.model("Company", companySchema);
