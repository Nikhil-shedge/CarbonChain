# CarbonChain Architecture

CarbonChain is a hybrid academic blockchain application.

## Runtime Flow

React frontend

↓

Express/Node.js API

↓

MongoDB

and

React frontend

↓

MetaMask

↓

Local Ethereum network

↓

Solidity smart contract

## Why Hybrid

Not every application concern belongs on-chain. CarbonChain keeps identity, profiles, verification decisions, emissions, and UI metadata in MongoDB because those records are application data. The smart contract controls the parts where tamper-resistant public state matters: carbon-credit balances, locked listed credits, ownership transfers, listings, and ETH settlement.

## On-Chain Responsibilities

- Authoritative carbon-credit balances.
- Company wallet verification for contract-level trading.
- Credit allocation by the owner/admin wallet.
- Listing creation, cancellation, and purchase settlement.
- ETH proceeds transfer to sellers.
- Events for allocation, listing, purchase, cancellation, and credit transfer.

## Off-Chain Responsibilities

- Company registration and login.
- Password hashing and JWT authentication.
- Admin/company roles.
- Company profiles and verification status.
- Emission records and estimated CO2 calculations.
- Marketplace and transaction indexing after confirmed blockchain receipts.

## Data Consistency

The frontend waits for transaction receipts before indexing listings or purchases in MongoDB. MongoDB is useful for search, display, and history, but credit ownership is always read from the smart contract.

## Limitation

This project is an academic prototype demonstrating blockchain-based carbon credit management and trading. It does not issue officially certified carbon credits and is not connected to an authorized carbon registry, exchange, or regulatory authority.
