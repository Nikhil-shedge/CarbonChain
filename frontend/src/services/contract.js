import { ethers } from "ethers";
import abi from "../abi/CarbonChain.json";
import addressFile from "../abi/contract-address.json?url";

const configuredAddress = import.meta.env.VITE_CONTRACT_ADDRESS;
const chainHex = import.meta.env.VITE_CHAIN_HEX || "0x7a69";

export async function loadContractAddress() {
  if (configuredAddress) return configuredAddress;
  try {
    const response = await fetch(addressFile);
    if (!response.ok) return "";
    const payload = await response.json();
    return payload.address || "";
  } catch {
    return "";
  }
}

export async function ensureWalletReady() {
  if (!window.ethereum) {
    throw new Error("MetaMask is not installed.");
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const network = await provider.getNetwork();
  if (network.chainId !== BigInt(import.meta.env.VITE_CHAIN_ID || 31337)) {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: chainHex }]
      });
    } catch (error) {
      if (error.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: chainHex,
              chainName: "CarbonChain Local Hardhat",
              nativeCurrency: { name: "Test ETH", symbol: "ETH", decimals: 18 },
              rpcUrls: [import.meta.env.VITE_RPC_URL || "http://127.0.0.1:8545"],
              blockExplorerUrls: []
            }
          ]
        });
      } else {
        throw new Error("Please switch MetaMask to the CarbonChain local Ethereum network.");
      }
    }
  }

  return provider;
}

export async function getSignerContract() {
  const provider = await ensureWalletReady();
  const signer = await provider.getSigner();
  const address = await loadContractAddress();
  if (!address) {
    throw new Error("Contract address is missing. Deploy the smart contract first.");
  }
  return new ethers.Contract(address, abi, signer);
}

export async function getReadContract() {
  const provider = new ethers.JsonRpcProvider(import.meta.env.VITE_RPC_URL || "http://127.0.0.1:8545");
  const address = await loadContractAddress();
  if (!address) return null;
  return new ethers.Contract(address, abi, provider);
}

export function mapChainError(error) {
  const text = `${error?.shortMessage || ""} ${error?.reason || ""} ${error?.message || ""}`;
  if (error?.code === 4001 || text.includes("user rejected")) return "Transaction was cancelled in MetaMask.";
  if (text.includes("INSUFFICIENT_CREDITS")) return "You do not have enough carbon credits.";
  if (text.includes("LISTING_NOT_ACTIVE")) return "This listing is no longer available.";
  if (text.includes("INCORRECT_PAYMENT")) return "The ETH payment does not match the listing total.";
  if (text.includes("insufficient funds")) return "You do not have enough test ETH to complete this transaction.";
  if (text.includes("COMPANY_NOT_VERIFIED") || text.includes("BUYER_NOT_VERIFIED")) {
    return "This wallet must be verified before trading.";
  }
  return error?.shortMessage || error?.message || "Blockchain transaction failed.";
}

export function parseEvent(receipt, contract, eventName) {
  for (const log of receipt.logs) {
    try {
      const parsed = contract.interface.parseLog(log);
      if (parsed?.name === eventName) return parsed;
    } catch {
      // Non-contract log.
    }
  }
  return null;
}
