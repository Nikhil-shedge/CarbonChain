import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["admin", "company"], default: "company" },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company" },
    walletAddress: { type: String, trim: true, lowercase: true }
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
