import { Company } from "../models/Company.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { readWalletCreditSummary } from "../services/blockchainService.js";

export const listCompanies = asyncHandler(async (_req, res) => {
  const companies = await Company.find().sort({ createdAt: -1 });
  res.json({ success: true, companies });
});

export const getCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    throw new ApiError(404, "Company not found", "COMPANY_NOT_FOUND");
  }

  const credits = await readWalletCreditSummary(company.walletAddress);
  res.json({ success: true, company, credits });
});

export const updateCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    throw new ApiError(404, "Company not found", "COMPANY_NOT_FOUND");
  }

  if (req.user.role !== "admin" && req.user.companyId?._id.toString() !== company._id.toString()) {
    throw new ApiError(403, "You can only update your own company profile", "FORBIDDEN");
  }

  const fields = ["industry", "contactEmail", "contactPhone", "address"];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      company[field] = req.body[field];
    }
  });

  await company.save();
  res.json({ success: true, company });
});

export const verifyCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    throw new ApiError(404, "Company not found", "COMPANY_NOT_FOUND");
  }

  company.verificationStatus = "VERIFIED";
  company.verificationNotes = req.body.notes || "";
  await company.save();

  res.json({
    success: true,
    company,
    message:
      "Company verified off-chain. The admin wallet must also call setCompanyVerification(wallet, true) on the smart contract."
  });
});

export const rejectCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    throw new ApiError(404, "Company not found", "COMPANY_NOT_FOUND");
  }

  company.verificationStatus = "REJECTED";
  company.verificationNotes = req.body.notes || "";
  await company.save();

  await User.updateMany({ companyId: company._id }, { walletAddress: company.walletAddress });
  res.json({ success: true, company });
});
