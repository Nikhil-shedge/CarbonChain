# CarbonChain Smart Contract

`CarbonChain.sol` is a custom Solidity 0.8.x ledger and fixed-price marketplace.

## State

- `owner`: deployer/admin wallet.
- `verifiedCompanyWallets`: wallets allowed to trade.
- `balances`: authoritative carbon-credit ownership.
- `lockedBalances`: credits reserved in active listings.
- `listings`: fixed-price listing records.
- `totalCreditsAllocated`: lifetime allocated credits.
- `totalCreditsTraded`: lifetime traded credits.

## Events

- `CompanyRegistered`
- `CompanyVerificationUpdated`
- `CreditsAllocated`
- `CreditsListed`
- `CreditsPurchased`
- `ListingCancelled`
- `CreditsTransferred`
- `OwnershipTransferred`

## Functions

- `setCompanyVerification(address wallet, bool verified)`: owner-only contract verification.
- `allocateCredits(address to, uint256 quantity)`: owner-only credit allocation.
- `balanceOf(address wallet)`: total owned credits.
- `availableBalanceOf(address wallet)`: credits not locked in listings.
- `lockedBalanceOf(address wallet)`: listed credits reserved for sale.
- `createListing(uint256 quantity, uint256 pricePerCredit)`: verified seller creates a listing.
- `cancelListing(uint256 listingId)`: seller cancels an active listing.
- `purchaseListing(uint256 listingId, uint256 quantity)`: verified buyer pays ETH and receives credits.

## Access Control

Only `owner` can verify wallets and allocate credits. Only verified wallets can create listings or purchase credits. Only the listing seller can cancel their listing.

## Marketplace Workflow

1. Admin verifies a company wallet on-chain.
2. Admin allocates credits to the wallet.
3. Seller creates a listing; credits are locked.
4. Buyer purchases all or part of the listing with exact ETH payment.
5. Contract updates balances, unlocks the purchased amount, transfers ETH to seller, and emits events.

## Security Considerations

- Validates non-zero addresses, quantities, and prices.
- Prevents self-purchase.
- Prevents selling more than available credits by using locked balances.
- Uses checks-effects-interactions and a non-reentrancy guard for purchases.
- Does not store or require private keys.
- Uses local Hardhat ETH only for development.
