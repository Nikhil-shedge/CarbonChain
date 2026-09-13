# CarbonChain

CarbonChain is an academic blockchain mini-project for carbon-credit trading and management using React, Express, MongoDB, MetaMask, Hardhat, and a Solidity smart contract.

1 Carbon Credit = 1 metric ton of CO2 equivalent (tCO2e).

This project is an academic prototype demonstrating blockchain-based carbon credit management and trading. It does not issue officially certified carbon credits and is not connected to an authorized carbon registry, exchange, or regulatory authority.

## Features

- Company registration and JWT login.
- Admin login from seeded environment credentials.
- Admin company verification and rejection.
- On-chain company wallet verification.
- On-chain credit allocation by admin wallet.
- MetaMask wallet connection and local network checks.
- Smart-contract carbon-credit balances.
- Fixed-price sell listings with locked credits.
- ETH purchase settlement on a local Hardhat network.
- Transaction receipt indexing in MongoDB.
- Emission records with documented configurable factors.
- Admin statistics and marketplace/transaction views.

## Architecture

CarbonChain uses a hybrid design:

- MongoDB stores users, hashed passwords, company profiles, verification status, emissions, marketplace metadata, and indexed transactions.
- Ethereum stores authoritative carbon-credit ownership, locked listings, allocation, transfers, and settlement events.

See `docs/architecture/ARCHITECTURE.md`.

## Prerequisites

- Node.js 20+
- npm
- MongoDB running locally or a MongoDB connection string
- MetaMask browser extension

## Installation

```bash
npm run install:all
```

Or install each workspace separately:

```bash
npm install --prefix blockchain
npm install --prefix backend
npm install --prefix frontend
```

## Environment Variables

Copy the examples:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
cp blockchain/.env.example blockchain/.env
```

Set a strong `JWT_SECRET` and admin credentials in `backend/.env`.

Never commit `.env` files, real private keys, or production secrets.

## MongoDB Setup

For local MongoDB:

```bash
mongod
```

Use this URI in `backend/.env`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/carbonchain
```

## Hardhat Setup

Start a local Ethereum node:

```bash
npm run node --prefix blockchain
```

Compile and test:

```bash
npm run compile --prefix blockchain
npm test --prefix blockchain
```

Deploy to the local node from another terminal:

```bash
npm run deploy --prefix blockchain
```

The deploy script writes `frontend/src/abi/contract-address.json` and `backend/src/abi/contract-address.json`. Also copy the deployed address into `backend/.env` as `CONTRACT_ADDRESS` if you want backend read-only chain statistics.

## MetaMask Configuration

Add a local network:

- Network name: CarbonChain Local Hardhat
- RPC URL: `http://127.0.0.1:8545`
- Chain ID: `31337`
- Currency symbol: `ETH`

Hardhat prints development accounts and private keys when the node starts. You may import one of those private keys into MetaMask for local testing only.

Warning: Hardhat private keys are public development keys. Never use them with real funds or any public network.

## Backend Startup

Seed an admin account:

```bash
npm run seed:admin --prefix backend
```

Start the API:

```bash
npm run dev --prefix backend
```

Health check:

```bash
curl http://localhost:5000/health
```

## Frontend Startup

```bash
npm run dev --prefix frontend
```

Open `http://localhost:5173`.

## Demo Flow

1. Start Hardhat node.
2. Deploy the smart contract.
3. Start MongoDB.
4. Seed the admin.
5. Start backend and frontend.
6. Admin logs in.
7. Company A registers with a MetaMask/Hardhat wallet.
8. Admin verifies Company A, signing `setCompanyVerification` in MetaMask.
9. Company B registers.
10. Admin verifies Company B.
11. Admin allocates 500 credits to Company A and 200 credits to Company B.
12. Company A connects MetaMask.
13. Company A lists 100 credits at 0.01 ETH each.
14. Company B connects MetaMask.
15. Company B buys the active listing.
16. MetaMask confirms the transaction.
17. Contract transfers credits and ETH.
18. Company A balance becomes 400.
19. Company B balance becomes 300.
20. Both users can see the indexed blockchain transaction.

## Demo Accounts

Admin credentials come from `backend/.env`:

```env
ADMIN_EMAIL=admin@carbonchain.local
ADMIN_PASSWORD=ChangeMe123!
```

Company accounts are created through `/register`.

## Test Commands

```bash
npm test --prefix blockchain
npm test --prefix backend
npm run build --prefix frontend
```

Root convenience:

```bash
npm test
npm run build
```

## Common Errors

- `MetaMask is not installed`: install the extension and refresh the app.
- `Please switch MetaMask`: select chain ID `31337`.
- `Contract address is missing`: run `npm run deploy --prefix blockchain`.
- `Company verification is required`: admin must verify the company off-chain and on-chain.
- `You do not have enough test ETH`: import/fund a local Hardhat test account.
- `MongoDB connection failed`: start MongoDB or update `MONGODB_URI`.

## Security Notes

- Passwords are hashed with bcryptjs.
- JWT protects authenticated routes.
- Role middleware protects admin/company routes.
- Helmet, CORS, request validation, and login rate limiting are enabled.
- Private keys are not stored by the app.
- The smart contract validates access, quantities, prices, and settlement rules.

## Limitations

- Academic prototype only.
- Uses local Hardhat ETH, not real money.
- Does not connect to official carbon registries.
- Emissions are simple estimates from configurable factors, not official accounting.
- Transaction indexing happens after frontend receipt confirmation; production systems would usually add a backend event indexer.
