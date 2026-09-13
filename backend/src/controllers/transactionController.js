import { Transaction } from "../models/Transaction.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listTransactions = asyncHandler(async (req, res) => {
  const query = {};
  if (req.user.role === "company") {
    query.$or = [{ buyerCompanyId: req.user.companyId?._id }, { sellerCompanyId: req.user.companyId?._id }];
  }

  const transactions = await Transaction.find(query)
    .populate("buyerCompanyId")
    .populate("sellerCompanyId")
    .sort({ createdAt: -1 });

  res.json({ success: true, transactions });
});

export const getTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findById(req.params.id).populate("buyerCompanyId").populate("sellerCompanyId");
  if (!transaction) {
    throw new ApiError(404, "Transaction not found", "TRANSACTION_NOT_FOUND");
  }

  if (
    req.user.role === "company" &&
    transaction.buyerCompanyId?._id.toString() !== req.user.companyId?._id.toString() &&
    transaction.sellerCompanyId?._id.toString() !== req.user.companyId?._id.toString()
  ) {
    throw new ApiError(403, "You cannot view this transaction", "FORBIDDEN");
  }

  res.json({ success: true, transaction });
});
