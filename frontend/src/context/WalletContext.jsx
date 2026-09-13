import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { ethers } from "ethers";
import { getReadContract } from "../services/contract";

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
  const [address, setAddress] = useState("");
  const [ethBalance, setEthBalance] = useState("0");
  const [creditBalance, setCreditBalance] = useState("0");

  async function refreshBalances(wallet = address) {
    if (!wallet || !window.ethereum) return;
    const provider = new ethers.BrowserProvider(window.ethereum);
    const eth = await provider.getBalance(wallet);
    setEthBalance(ethers.formatEther(eth));

    const contract = await getReadContract();
    if (contract) {
      const credits = await contract.balanceOf(wallet);
      setCreditBalance(credits.toString());
    }
  }

  useEffect(() => {
    if (!window.ethereum) return undefined;
    const accountsChanged = (accounts) => {
      setAddress(accounts[0] || "");
      if (accounts[0]) refreshBalances(accounts[0]);
    };
    const chainChanged = () => window.location.reload();

    window.ethereum.on("accountsChanged", accountsChanged);
    window.ethereum.on("chainChanged", chainChanged);
    return () => {
      window.ethereum.removeListener("accountsChanged", accountsChanged);
      window.ethereum.removeListener("chainChanged", chainChanged);
    };
  }, []);

  const value = useMemo(
    () => ({
      address,
      ethBalance,
      creditBalance,
      async connect() {
        if (!window.ethereum) throw new Error("MetaMask is not installed.");
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        setAddress(accounts[0]);
        await refreshBalances(accounts[0]);
        return accounts[0];
      },
      refreshBalances
    }),
    [address, ethBalance, creditBalance]
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  return useContext(WalletContext);
}
