import bcrypt from "bcryptjs";
import { Company } from "../models/Company.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signToken } from "../utils/jwt.js";

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    walletAddress: user.walletAddress,
    company: user.companyId || null
  };
}

export const register = asyncHandler(async (req, res) => {
  const { companyName, email, password, industry, contactEmail, contactPhone, address, walletAddress } = req.body;
  const normalizedWallet = walletAddress.toLowerCase();

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, "Email is already registered", "DUPLICATE_EMAIL");
  }

  const existingCompany = await Company.findOne({ walletAddress: normalizedWallet });
  if (existingCompany) {
    throw new ApiError(409, "Wallet address is already registered", "DUPLICATE_WALLET");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const company = await Company.create({
    companyName,
    industry,
    contactEmail,
    contactPhone,
    address,
    walletAddress: normalizedWallet
  });

  const user = await User.create({
    name: companyName,
    email,
    passwordHash,
    role: "company",
    companyId: company._id,
    walletAddress: normalizedWallet
  });

  await user.populate("companyId");
  const token = signToken(user);

  res.status(201).json({ success: true, token, user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash").populate("companyId");

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }

  const token = signToken(user);
  res.json({ success: true, token, user: publicUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});

export const logout = asyncHandler(async (_req, res) => {
  res.json({ success: true, message: "Logged out locally. Remove the token on the client." });
});
