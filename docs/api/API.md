# CarbonChain API

Base URL: `http://localhost:5000/api`

Error response shape:

```json
{
  "success": false,
  "message": "Human readable message",
  "code": "ERROR_CODE"
}
```

## Authentication

### `POST /auth/register`

Auth: public

Body:

```json
{
  "companyName": "ABC Steel",
  "email": "team@abc.example",
  "password": "Password1!",
  "industry": "Steel",
  "contactEmail": "contact@abc.example",
  "contactPhone": "+1 555 0100",
  "address": "Company address",
  "walletAddress": "0x..."
}
```

Creates a company user with `PENDING` verification.

### `POST /auth/login`

Auth: public, rate-limited

Body:

```json
{
  "email": "team@abc.example",
  "password": "Password1!"
}
```

Returns a JWT and public user object.

### `GET /auth/me`

Auth: Bearer token

Returns the current user.

### `POST /auth/logout`

Auth: Bearer token

Client removes the stored token.

## Companies

### `GET /companies`

Auth: admin

Returns all registered companies.

### `GET /companies/:id`

Auth: admin or owning company

Returns company profile and, if configured, read-only smart-contract credit summary.

### `PUT /companies/:id`

Auth: admin or owning company

Updates profile fields.

### `PATCH /companies/:id/verify`

Auth: admin

Marks a company as verified in MongoDB. The admin must also call `setCompanyVerification(wallet, true)` on-chain.

### `PATCH /companies/:id/reject`

Auth: admin

Marks a company as rejected.

## Emissions

### `POST /emissions`

Auth: company/admin

Body:

```json
{
  "reportingPeriod": "2026-Q1",
  "electricityUsage": 12000,
  "fuelUsage": 800
}
```

Stores an academic estimated CO2 record using configurable factors.

### `GET /emissions`

Auth: company/admin

Companies see their own records. Admin can filter with `?companyId=`.

### `GET /emissions/:companyId`

Auth: admin or owning company

Returns records for one company.

## Marketplace

### `GET /marketplace`

Auth: company/admin

Query: `status`, `search`

Returns indexed listing metadata.

### `GET /marketplace/:id`

Auth: company/admin

Returns one indexed listing.

### `POST /marketplace`

Auth: verified company

Indexes a listing after a confirmed `createListing` blockchain receipt.

Body:

```json
{
  "blockchainListingId": "1",
  "quantity": 100,
  "remainingQuantity": 100,
  "pricePerCredit": "0.01",
  "transactionHash": "0x..."
}
```

### `PATCH /marketplace/:id/cancel`

Auth: verified seller

Marks indexed listing metadata as cancelled after on-chain cancellation.

### `POST /marketplace/transactions`

Auth: verified company

Indexes a purchase after a confirmed blockchain receipt.

## Transactions

### `GET /transactions`

Auth: company/admin

Admin sees all confirmed transactions. Companies see transactions where they are buyer or seller.

### `GET /transactions/:id`

Auth: company/admin

Returns transaction detail.

## Admin

### `GET /admin/dashboard`

Auth: admin

Returns platform statistics with smart-contract totals when a contract address is configured.

### `GET /admin/statistics`

Auth: admin

Alias for dashboard statistics.
