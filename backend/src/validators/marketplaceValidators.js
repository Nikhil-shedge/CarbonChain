import { body } from "express-validator";

export const listingValidator = [
  body("blockchainListingId").trim().notEmpty().withMessage("Blockchain listing id is required"),
  body("quantity").isInt({ min: 1 }).withMessage("Quantity must be greater than zero"),
  body("remainingQuantity").optional().isInt({ min: 0 }).withMessage("Remaining quantity must be non-negative"),
  body("pricePerCredit").trim().notEmpty().withMessage("Price per credit is required"),
  body("transactionHash").trim().notEmpty().withMessage("Transaction hash is required")
];

export const purchaseIndexValidator = [
  body("blockchainTransactionHash").trim().notEmpty().withMessage("Transaction hash is required"),
  body("listingId").trim().notEmpty().withMessage("Listing id is required"),
  body("buyerWallet").trim().notEmpty().withMessage("Buyer wallet is required"),
  body("sellerWallet").trim().notEmpty().withMessage("Seller wallet is required"),
  body("creditAmount").isInt({ min: 1 }).withMessage("Credit amount must be greater than zero"),
  body("pricePerCredit").trim().notEmpty().withMessage("Price per credit is required"),
  body("totalPrice").trim().notEmpty().withMessage("Total price is required"),
  body("blockNumber").optional().isInt({ min: 0 }).withMessage("Block number must be valid")
];
