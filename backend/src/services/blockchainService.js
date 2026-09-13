import { ethers } from "ethers";
import { env } from "../config/env.js";

const carbonChainAbi = [
  "function balanceOf(address wallet) view returns (uint256)",
  "function availableBalanceOf(address wallet) view returns (uint256)",
  "function lockedBalanceOf(address wallet) view returns (uint256)",
  "function totalCreditsAllocated() view returns (uint256)",
  "function totalCreditsTraded() view returns (uint256)",
  "function nextListingId() view returns (uint256)",
  "function getListing(uint256 listingId) view returns (tuple(uint256 id,address seller,uint256 quantity,uint256 remainingQuantity,uint256 pricePerCredit,bool active,uint256 createdAt))"
];

export function getReadOnlyContract() {
  if (!env.contractAddress) {
    return null;
  }
  const provider = new ethers.JsonRpcProvider(env.rpcUrl);
  return new ethers.Contract(env.contractAddress, carbonChainAbi, provider);
}

export async function readWalletCreditSummary(walletAddress) {
  const contract = getReadOnlyContract();
  if (!contract || !ethers.isAddress(walletAddress)) {
    return null;
  }

  const [balance, available, lockedBalance] = await Promise.all([
    contract.balanceOf(walletAddress),
    contract.availableBalanceOf(walletAddress),
    contract.lockedBalanceOf(walletAddress)
  ]);

  return {
    balance: balance.toString(),
    available: available.toString(),
    locked: lockedBalance.toString()
  };
}

export async function readPlatformTotals() {
  const contract = getReadOnlyContract();
  if (!contract) {
    return { totalCreditsAllocated: "0", totalCreditsTraded: "0" };
  }

  const [totalCreditsAllocated, totalCreditsTraded] = await Promise.all([
    contract.totalCreditsAllocated(),
    contract.totalCreditsTraded()
  ]);

  return {
    totalCreditsAllocated: totalCreditsAllocated.toString(),
    totalCreditsTraded: totalCreditsTraded.toString()
  };
}
