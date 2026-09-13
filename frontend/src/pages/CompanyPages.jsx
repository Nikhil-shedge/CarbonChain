import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { StatCard } from "../components/StatCard";
import { TxHash } from "../components/TxHash";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useWallet } from "../context/WalletContext";
import { api, apiMessage } from "../services/api";
import { getSignerContract, mapChainError, parseEvent } from "../services/contract";
import { formatNumber, shortAddress } from "../utils/format";

export function CompanyDashboard() {
  const { user } = useAuth();
  const {
    address,
    creditBalance,
    ethBalance,
    connect,
    refreshBalances
  } = useWallet();

  const [emissions, setEmissions] = useState([]);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    api.get("/emissions")
      .then(({ data }) => setEmissions(data.emissions))
      .catch(() => {});

    api.get("/transactions")
      .then(({ data }) => setTransactions(data.transactions))
      .catch(() => {});

    if (address) {
      refreshBalances(address);
    }
  }, [address]);

  const estimated = emissions
    .reduce((sum, item) => sum + Number(item.estimatedCO2 || 0), 0)
    .toFixed(3);

  const verified =
    user.company?.verificationStatus === "VERIFIED";

  const availableCredits = Number(creditBalance || 0);

  const recentTransactions = transactions.slice(0, 4);

  return (
    <section className="company-dashboard">

      {/* ================= HERO ================= */}
      <div className="company-hero">

        <div className="company-hero-content">

          <div className="dashboard-eyebrow">
            <span className="live-dot"></span>
            CARBONCHAIN ORGANIZATION PORTAL
          </div>

          <h1>
            Manage your carbon
            <span> position.</span>
          </h1>

          <p>
            Track carbon assets, emissions and blockchain
            activity from one centralized workspace.
          </p>

          <div className="company-identity">

            <div className="company-avatar">
              {user.company?.companyName?.slice(0, 2).toUpperCase()}
            </div>

            <div>
              <strong>{user.company?.companyName}</strong>

              <div className="company-meta">
                {user.company?.industry || "Organization"}

                <span className="identity-divider">•</span>

                <span className={verified ? "verified-text" : "pending-text"}>
                  {verified ? "VERIFIED ORGANIZATION" : "VERIFICATION PENDING"}
                </span>
              </div>
            </div>

          </div>

        </div>

        <div className="network-card">

          <div className="network-card-header">
            <span>NETWORK</span>
            <span className="network-online">
              <i></i> ONLINE
            </span>
          </div>

          <strong>HARDHAT LOCAL</strong>

          <small>
            CHAIN 31337 · ETHEREUM
          </small>

        </div>

      </div>


      {/* ================= CORE METRICS ================= */}
      <div className="company-metrics">

        <div className="carbon-metric primary">

          <div className="metric-top">
            <span>CARBON ASSETS</span>
            <span className="metric-icon">◆</span>
          </div>

          <div className="metric-number">
            {availableCredits}
            <span> CC</span>
          </div>

          <div className="metric-bottom">
            <span>Carbon credits owned</span>
            <span className="metric-live">ON-CHAIN</span>
          </div>

        </div>


        <div className="carbon-metric">

          <div className="metric-top">
            <span>CO₂ FOOTPRINT</span>
            <span className="metric-icon">◉</span>
          </div>

          <div className="metric-number">
            {estimated}
            <span> tCO₂e</span>
          </div>

          <div className="metric-bottom">
            <span>Estimated emissions</span>
            <span>OFF-CHAIN</span>
          </div>

        </div>


        <div className="carbon-metric">

          <div className="metric-top">
            <span>WALLET BALANCE</span>
            <span className="metric-icon">Ξ</span>
          </div>

          <div className="metric-number eth-number">
            {Number(ethBalance || 0).toFixed(4)}
            <span> ETH</span>
          </div>

          <div className="metric-bottom">
            <span>Local test balance</span>
            <span>ETHEREUM</span>
          </div>

        </div>


        <div className="carbon-metric">

          <div className="metric-top">
            <span>IDENTITY</span>
            <span className="metric-icon">◇</span>
          </div>

          <div className="wallet-address">
            {address
              ? shortAddress(address)
              : "NOT CONNECTED"}
          </div>

          <div className="metric-bottom">
            <span>Blockchain wallet</span>

            <button
              className="mini-connect"
              onClick={connect}
            >
              {address ? "CONNECTED" : "CONNECT"}
            </button>
          </div>

        </div>

      </div>


      {/* ================= MAIN GRID ================= */}
      <div className="company-main-grid">

        {/* -------- Carbon Position -------- */}
        <div className="dashboard-panel carbon-position">

          <div className="panel-heading">

            <div>
              <span className="panel-kicker">
                ASSET POSITION
              </span>

              <h2>Carbon holdings</h2>
            </div>

            <span className="panel-status">
              <i></i> LIVE
            </span>

          </div>


          <div className="carbon-orbit">

            <div className="orbit-ring ring-one"></div>
            <div className="orbit-ring ring-two"></div>

            <div className="carbon-core">
              <strong>{availableCredits}</strong>
              <span>CARBON CREDITS</span>
            </div>

            <div className="orbit-label orbit-top">
              CC
            </div>

            <div className="orbit-label orbit-right">
              CO₂
            </div>

            <div className="orbit-label orbit-bottom">
              ETH
            </div>

          </div>


          <div className="position-summary">

            <div>
              <span>AVAILABLE</span>
              <strong>{availableCredits} CC</strong>
            </div>

            <div>
              <span>LOCKED</span>
              <strong>— CC</strong>
            </div>

            <div>
              <span>STATUS</span>
              <strong className="green-text">
                VERIFIED
              </strong>
            </div>

          </div>

        </div>


        {/* -------- Quick Actions -------- */}
        <div className="dashboard-panel quick-actions">

          <div className="panel-heading">

            <div>
              <span className="panel-kicker">
                OPERATIONS
              </span>

              <h2>Quick actions</h2>
            </div>

          </div>


          <div className="action-grid">

            <Link
              to="/sell"
              className="carbon-action sell-action"
            >
              <span className="action-icon">↗</span>

              <div>
                <strong>Sell credits</strong>
                <p>List carbon assets</p>
              </div>

              <span className="action-arrow">→</span>
            </Link>


            <Link
              to="/marketplace"
              className="carbon-action"
            >
              <span className="action-icon">◆</span>

              <div>
                <strong>Marketplace</strong>
                <p>Browse available credits</p>
              </div>

              <span className="action-arrow">→</span>
            </Link>


            <Link
              to="/emissions"
              className="carbon-action"
            >
              <span className="action-icon">◉</span>

              <div>
                <strong>Record emissions</strong>
                <p>Update CO₂ footprint</p>
              </div>

              <span className="action-arrow">→</span>
            </Link>


            <Link
              to="/wallet"
              className="carbon-action"
            >
              <span className="action-icon">Ξ</span>

              <div>
                <strong>Wallet</strong>
                <p>View blockchain identity</p>
              </div>

              <span className="action-arrow">→</span>
            </Link>

          </div>

        </div>

      </div>


      {/* ================= EMISSIONS ================= */}
      <div className="dashboard-panel emissions-panel">

        <div className="panel-heading">

          <div>
            <span className="panel-kicker">
              ENVIRONMENTAL DATA
            </span>

            <h2>Emissions intelligence</h2>

            <p>
              Historical CO₂ emissions recorded by your organization.
            </p>
          </div>

          <Link
            to="/emissions"
            className="panel-link"
          >
            VIEW ALL →
          </Link>

        </div>


        {emissions.length ? (

          <div className="emissions-chart">

            <ResponsiveContainer width="100%" height={280}>

              <BarChart
                data={emissions.slice().reverse()}
                margin={{
                  top: 10,
                  right: 10,
                  left: 0,
                  bottom: 0
                }}
              >

                <XAxis
                  dataKey="reportingPeriod"
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  cursor={{ opacity: 0.08 }}
                  formatter={(value) => [
                    `${value} tCO₂e`,
                    "Emissions"
                  ]}
                />

                <Bar
                  dataKey="estimatedCO2"
                  fill="#a8ff3e"
                  radius={[6, 6, 0, 0]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        ) : (

          <div className="dashboard-empty">

            <div className="empty-icon">
              ◌
            </div>

            <strong>No emissions data yet</strong>

            <p>
              Record your first emissions period to begin
              tracking your environmental footprint.
            </p>

            <Link
              to="/emissions"
              className="empty-button"
            >
              ADD EMISSIONS →
            </Link>

          </div>

        )}

      </div>


      {/* ================= TRANSACTIONS ================= */}
      <div className="dashboard-panel transactions-panel">

        <div className="panel-heading">

          <div>
            <span className="panel-kicker">
              BLOCKCHAIN ACTIVITY
            </span>

            <h2>Recent settlements</h2>

            <p>
              Latest carbon-credit transactions confirmed on-chain.
            </p>
          </div>

          <Link
            to="/company/transactions"
            className="panel-link"
          >
            VIEW LEDGER →
          </Link>

        </div>


        {recentTransactions.length ? (

          <TransactionTable
            transactions={recentTransactions}
          />

        ) : (

          <div className="dashboard-empty compact">

            <div className="empty-icon">
              ⛓
            </div>

            <strong>No blockchain transactions yet</strong>

            <p>
              Completed carbon-credit trades will appear here.
            </p>

          </div>

        )}

      </div>


      {/* ================= FOOTER STATUS ================= */}
      <div className="dashboard-system-bar">

        <div>
          <span className="system-dot"></span>
          SMART CONTRACT
          <strong>ACTIVE</strong>
        </div>

        <div>
          <span className="system-dot"></span>
          DATABASE
          <strong>CONNECTED</strong>
        </div>

        <div>
          <span className="system-dot"></span>
          ORGANIZATION
          <strong>
            {verified ? "VERIFIED" : "PENDING"}
          </strong>
        </div>

        <div className="system-wallet">
          {address
            ? shortAddress(address)
            : "Wallet not connected"}
        </div>

      </div>

    </section>
  );
}
export function WalletPage() {
  const {
    address,
    ethBalance,
    creditBalance,
    connect,
    refreshBalances
  } = useWallet();

  const credits = Number(creditBalance || 0);
  const eth = Number(ethBalance || 0);

  return (
    <section className="wallet-console">

      {/* ================= HERO ================= */}

      <div className="wallet-hero">

        <div>

          <div className="dashboard-eyebrow">
            <span className="live-dot"></span>
            BLOCKCHAIN ASSET WALLET
          </div>

          <h1>
            Your digital
            <span> carbon wallet.</span>
          </h1>

          <p>
            Manage your Ethereum wallet, carbon-credit holdings
            and blockchain identity from one secure interface.
          </p>

        </div>

        <div className="wallet-network-card">

          <div className="wallet-network-top">
            <span>NETWORK STATUS</span>

            <span className="network-online">
              <i></i>
              ONLINE
            </span>
          </div>

          <strong>HARDHAT LOCAL</strong>

          <small>
            CHAIN 31337 · ETHEREUM
          </small>

        </div>

      </div>


      {/* ================= WALLET IDENTITY ================= */}

      <div className="wallet-identity-panel">

        <div className="wallet-identity-main">

          <div className="wallet-large-icon">
            Ξ
          </div>

          <div>

            <span className="wallet-label">
              CONNECTED WALLET
            </span>

            <div className="wallet-address-large">

              {address
                ? address
                : "No wallet connected"}

            </div>

            <div className="wallet-identity-status">

              <span className={address ? "status-online" : "status-offline"}>
                <i></i>

                {address
                  ? "WALLET CONNECTED"
                  : "WALLET DISCONNECTED"}
              </span>

              <span>
                METAMASK
              </span>

            </div>

          </div>

        </div>


        <div className="wallet-identity-actions">

          <button
            className="wallet-primary-btn"
            onClick={connect}
          >
            {address
              ? "RECONNECT WALLET"
              : "CONNECT METAMASK →"}
          </button>

          <button
            className="wallet-refresh-btn"
            disabled={!address}
            onClick={() => refreshBalances(address)}
          >
            ↻
            <span>REFRESH</span>
          </button>

        </div>

      </div>


      {/* ================= ASSET CARDS ================= */}

      <div className="wallet-assets">

        {/* Carbon credits */}

        <div className="wallet-asset-card carbon-card">

          <div className="asset-card-top">

            <span>CARBON ASSETS</span>

            <div className="asset-card-icon">
              CC
            </div>

          </div>

          <div className="asset-balance">
            {credits.toLocaleString()}
            <span>CC</span>
          </div>

          <p>
            Carbon credits owned by this wallet.
          </p>

          <div className="asset-card-footer">

            <span>
              1 CC = 1 tCO₂e
            </span>

            <strong>
              ON-CHAIN
            </strong>

          </div>

        </div>


        {/* ETH */}

        <div className="wallet-asset-card eth-card">

          <div className="asset-card-top">

            <span>ETHEREUM BALANCE</span>

            <div className="asset-card-icon">
              Ξ
            </div>

          </div>

          <div className="asset-balance">
            {eth.toFixed(4)}
            <span>ETH</span>
          </div>

          <p>
            Local test ETH available for blockchain transactions.
          </p>

          <div className="asset-card-footer">

            <span>
              GAS / SETTLEMENT
            </span>

            <strong>
              TESTNET
            </strong>

          </div>

        </div>


        {/* Wallet status */}

        <div className="wallet-asset-card identity-card">

          <div className="asset-card-top">

            <span>BLOCKCHAIN IDENTITY</span>

            <div className="asset-card-icon">
              ◇
            </div>

          </div>

          <div className="identity-value">

            {address
              ? "VERIFIED WALLET"
              : "NOT CONNECTED"}

          </div>

          <p>
            This wallet address is used to identify your
            organization on the blockchain.
          </p>

          <div className="asset-card-footer">

            <span>
              CHAIN ID
            </span>

            <strong>
              31337
            </strong>

          </div>

        </div>

      </div>


      {/* ================= CARBON POSITION ================= */}

      <div className="wallet-main-grid">

        <div className="wallet-panel">

          <div className="wallet-panel-heading">

            <div>

              <span className="wallet-kicker">
                ASSET OWNERSHIP
              </span>

              <h2>
                Carbon position
              </h2>

            </div>

            <span className="wallet-live-badge">
              ● LIVE
            </span>

          </div>


          <div className="carbon-wallet-visual">

            <div className="wallet-circle outer"></div>

            <div className="wallet-circle middle"></div>

            <div className="wallet-circle inner"></div>

            <div className="wallet-credit-core">

              <span>
                CARBON
              </span>

              <strong>
                {credits}
              </strong>

              <small>
                CREDITS
              </small>

            </div>

          </div>


          <div className="wallet-position-row">

            <div>
              <span>OWNED</span>
              <strong>
                {credits} CC
              </strong>
            </div>

            <div>
              <span>AVAILABLE</span>
              <strong>
                {credits} CC
              </strong>
            </div>

            <div>
              <span>LOCKED</span>
              <strong>
                0 CC
              </strong>
            </div>

          </div>

        </div>


        {/* ================= HOW IT WORKS ================= */}

        <div className="wallet-panel wallet-explanation">

          <div className="wallet-panel-heading">

            <div>

              <span className="wallet-kicker">
                WALLET ARCHITECTURE
              </span>

              <h2>
                How ownership works
              </h2>

            </div>

          </div>


          <div className="wallet-flow">

            <div className="wallet-flow-item">

              <div className="wallet-flow-number">
                01
              </div>

              <div>

                <strong>
                  Your wallet
                </strong>

                <p>
                  MetaMask provides your Ethereum-compatible
                  blockchain identity.
                </p>

              </div>

            </div>


            <div className="wallet-flow-line"></div>


            <div className="wallet-flow-item">

              <div className="wallet-flow-number">
                02
              </div>

              <div>

                <strong>
                  Smart contract
                </strong>

                <p>
                  CarbonChain maintains the authoritative
                  carbon-credit balance on-chain.
                </p>

              </div>

            </div>


            <div className="wallet-flow-line"></div>


            <div className="wallet-flow-item">

              <div className="wallet-flow-number">
                03
              </div>

              <div>

                <strong>
                  Trading
                </strong>

                <p>
                  Your wallet can use its credits to create
                  listings or purchase available assets.
                </p>

              </div>

            </div>

          </div>

        </div>

      </div>


      {/* ================= WALLET DETAILS ================= */}

      <div className="wallet-details-panel">

        <div className="wallet-details-heading">

          <div>

            <span className="wallet-kicker">
              BLOCKCHAIN IDENTITY
            </span>

            <h2>
              Wallet details
            </h2>

          </div>

        </div>


        <div className="wallet-detail-grid">

          <div className="wallet-detail">

            <span>WALLET ADDRESS</span>

            <code>
              {address || "Not connected"}
            </code>

          </div>


          <div className="wallet-detail">

            <span>NETWORK</span>

            <strong>
              Hardhat Local
            </strong>

          </div>


          <div className="wallet-detail">

            <span>CHAIN ID</span>

            <strong>
              31337
            </strong>

          </div>


          <div className="wallet-detail">

            <span>NATIVE ASSET</span>

            <strong>
              ETH
            </strong>

          </div>


          <div className="wallet-detail">

            <span>CARBON ASSET</span>

            <strong>
              Carbon Credit / CC
            </strong>

          </div>


          <div className="wallet-detail">

            <span>OWNERSHIP SOURCE</span>

            <strong className="wallet-onchain">
              ● SMART CONTRACT
            </strong>

          </div>

        </div>

      </div>


      {/* ================= PROTOTYPE NOTICE ================= */}

      <div className="wallet-notice">

        <div className="wallet-notice-icon">
          !
        </div>

        <div>

          <strong>
            Academic blockchain environment
          </strong>

          <p>
            CarbonChain currently operates on a local Hardhat
            network. ETH shown here is test ETH and carbon
            credits represent simulated assets for this academic
            prototype.
          </p>

        </div>

      </div>

    </section>
  );
}

export function MarketplacePage() {
  const [listings, setListings] = useState([]);
  const [search, setSearch] = useState("");
  const [loadingId, setLoadingId] = useState("");

  const toast = useToast();

  const {
    address,
    connect,
    refreshBalances
  } = useWallet();

  async function load() {
    const { data } = await api.get("/marketplace", {
      params: {
        status: "ACTIVE",
        search
      }
    });

    setListings(data.listings);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function buy(listing) {
    try {
      const buyer = address || (await connect());

      setLoadingId(listing._id);

      const contract = await getSignerContract();

      const chainListing = await contract.getListing(
        listing.blockchainListingId
      );

      const quantity = BigInt(
        chainListing.remainingQuantity
      );

      if (
        quantity === 0n ||
        !chainListing.active
      ) {
        throw new Error(
          "This listing is no longer available."
        );
      }

      const totalPrice =
        chainListing.pricePerCredit * quantity;

      const tx = await contract.purchaseListing(
        listing.blockchainListingId,
        quantity,
        {
          value: totalPrice
        }
      );

      toast.show(
        "Transaction submitted. Waiting for confirmation..."
      );

      const receipt = await tx.wait();

      const event = parseEvent(
        receipt,
        contract,
        "CreditsPurchased"
      );

      await api.post("/marketplace/transactions", {
        blockchainTransactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        listingId: listing.blockchainListingId,
        buyerWallet: buyer,
        sellerWallet: listing.sellerWalletAddress,
        creditAmount: Number(
          event?.args?.quantity || quantity
        ),
        pricePerCredit: ethers.formatEther(
          chainListing.pricePerCredit
        ),
        totalPrice: ethers.formatEther(
          totalPrice
        )
      });

      await refreshBalances(buyer);

      await load();

      toast.show(
        `Purchase confirmed: ${receipt.hash}`
      );

    } catch (error) {

      toast.show(
        mapChainError(error),
        "danger"
      );

    } finally {

      setLoadingId("");

    }
  }


  /* ================= MARKET STATS ================= */

  const totalCredits = listings.reduce(
    (sum, listing) =>
      sum + Number(listing.remainingQuantity || 0),
    0
  );

  const lowestPrice = listings.length
    ? Math.min(
        ...listings.map((listing) =>
          Number(listing.pricePerCredit || 0)
        )
      )
    : 0;

  const totalMarketValue = listings.reduce(
    (sum, listing) =>
      sum +
      Number(listing.remainingQuantity || 0) *
      Number(listing.pricePerCredit || 0),
    0
  );


  return (
    <section className="market-console">

      {/* =================================================
          HERO
      ================================================= */}

      <div className="market-hero">

        <div>

          <div className="dashboard-eyebrow">

            <span className="live-dot"></span>

            CARBON CREDIT EXCHANGE

          </div>

          <h1>
            Find your next
            <span> carbon asset.</span>
          </h1>

          <p>
            Browse fixed-price carbon-credit listings from
            verified companies and settle purchases directly
            through the CarbonChain smart contract.
          </p>

        </div>


        <div className="market-live-card">

          <div className="market-live-top">

            <span>
              MARKET STATUS
            </span>

            <strong>
              ● LIVE
            </strong>

          </div>

          <div className="market-live-value">
            {listings.length}
          </div>

          <p>
            Active marketplace listings
          </p>

        </div>

      </div>


      {/* =================================================
          MARKET STATS
      ================================================= */}

      <div className="market-stats">

        <div className="market-stat">

          <span>
            ACTIVE LISTINGS
          </span>

          <strong>
            {listings.length}
          </strong>

          <small>
            Available offers
          </small>

        </div>


        <div className="market-stat">

          <span>
            CREDITS AVAILABLE
          </span>

          <strong>
            {totalCredits.toLocaleString()}
          </strong>

          <small>
            Carbon credits
          </small>

        </div>


        <div className="market-stat">

          <span>
            LOWEST ASK
          </span>

          <strong>
            {lowestPrice
              ? lowestPrice.toFixed(4)
              : "—"}
            {lowestPrice ? (
              <small> ETH / CC</small>
            ) : null}
          </strong>

          <small>
            Best available price
          </small>

        </div>


        <div className="market-stat">

          <span>
            MARKET VALUE
          </span>

          <strong>
            {totalMarketValue.toFixed(4)}
            <small> ETH</small>
          </strong>

          <small>
            Current active inventory
          </small>

        </div>

      </div>


      {/* =================================================
          SEARCH BAR
      ================================================= */}

      <div className="market-toolbar">

        <div>

          <span className="market-kicker">
            MARKETPLACE
          </span>

          <h2>
            Available carbon credits
          </h2>

        </div>


        <form
          className="market-search"
          onSubmit={(event) => {
            event.preventDefault();
            load().catch(() => {});
          }}
        >

          <div className="market-search-input">

            <span>
              /
            </span>

            <input
              placeholder="Search by seller company..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>


          <button type="submit">
            SEARCH
          </button>


          <button
            type="button"
            className="market-refresh"
            onClick={() => load().catch(() => {})}
          >
            ↻
          </button>

        </form>

      </div>


      {/* =================================================
          LISTINGS
      ================================================= */}

      <div className="market-listings">

        {listings.map((listing, index) => {

          const quantity =
            Number(listing.remainingQuantity || 0);

          const price =
            Number(listing.pricePerCredit || 0);

          const total =
            quantity * price;

          const isBuying =
            loadingId === listing._id;

          return (
            <article
              className="market-listing"
              key={listing._id}
            >

              {/* Listing index */}

              <div className="listing-index">
                {String(index + 1).padStart(2, "0")}
              </div>


              {/* Seller */}

              <div className="listing-seller">

                <div className="seller-mark">
                  {(
                    listing.sellerCompanyId?.companyName ||
                    "C"
                  )
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div>

                  <span>
                    SELLER
                  </span>

                  <strong>
                    {listing.sellerCompanyId?.companyName ||
                      "Company"}
                  </strong>

                  <small>
                    {shortAddress(
                      listing.sellerWalletAddress
                    )}
                  </small>

                </div>

              </div>


              {/* Credits */}

              <div className="listing-metric">

                <span>
                  AVAILABLE
                </span>

                <strong>
                  {quantity.toLocaleString()}
                  <small> CC</small>
                </strong>

              </div>


              {/* Price */}

              <div className="listing-metric">

                <span>
                  PRICE / CREDIT
                </span>

                <strong>
                  {price.toFixed(4)}
                  <small> ETH</small>
                </strong>

              </div>


              {/* Total */}

              <div className="listing-metric listing-total">

                <span>
                  TOTAL VALUE
                </span>

                <strong>
                  {total.toFixed(4)}
                  <small> ETH</small>
                </strong>

              </div>


              {/* Buy */}

              <div className="listing-action">

                <button
                  disabled={isBuying}
                  onClick={() => buy(listing)}
                >

                  {isBuying
                    ? "PROCESSING..."
                    : "BUY ALL →"}

                </button>

                <span>
                  SMART CONTRACT
                </span>

              </div>

            </article>
          );
        })}


        {/* =================================================
            EMPTY STATE
        ================================================= */}

        {!listings.length && (

          <div className="market-empty">

            <div className="empty-orbit">

              <div>
                CC
              </div>

            </div>

            <span>
              MARKETPLACE EMPTY
            </span>

            <h3>
              No active listings found.
            </h3>

            <p>
              There are currently no carbon-credit offers
              matching your search.
            </p>

            {search && (
              <button
                onClick={() => {
                  setSearch("");
                  api
                    .get("/marketplace", {
                      params: {
                        status: "ACTIVE"
                      }
                    })
                    .then(({ data }) =>
                      setListings(data.listings)
                    )
                    .catch(() => {});
                }}
              >
                CLEAR SEARCH
              </button>
            )}

          </div>

        )}

      </div>


      {/* =================================================
          PURCHASE FLOW
      ================================================= */}

      <div className="market-process-panel">

        <div className="market-process-heading">

          <div>

            <span className="market-kicker">
              SETTLEMENT FLOW
            </span>

            <h2>
              How a purchase works
            </h2>

          </div>

          <span className="market-process-badge">
            ON-CHAIN
          </span>

        </div>


        <div className="market-process">

          <div className="market-process-item">

            <div className="market-process-number">
              01
            </div>

            <div>

              <strong>
                Select a listing
              </strong>

              <p>
                Choose the fixed-price carbon-credit
                offer that matches your requirement.
              </p>

            </div>

          </div>


          <div className="market-process-line"></div>


          <div className="market-process-item">

            <div className="market-process-number">
              02
            </div>

            <div>

              <strong>
                Confirm with MetaMask
              </strong>

              <p>
                The purchase amount is sent as test ETH
                through your connected wallet.
              </p>

            </div>

          </div>


          <div className="market-process-line"></div>


          <div className="market-process-item">

            <div className="market-process-number">
              03
            </div>

            <div>

              <strong>
                Smart contract settles
              </strong>

              <p>
                CarbonChain transfers the purchased credits
                and records the blockchain transaction.
              </p>

            </div>

          </div>

        </div>

      </div>


      {/* =================================================
          NOTICE
      ================================================= */}

      <div className="market-notice">

        <div className="market-notice-icon">
          ◇
        </div>

        <div>

          <strong>
            Fixed-price carbon marketplace
          </strong>

          <p>
            CarbonChain uses a fixed-price trading model.
            The marketplace interface displays active
            application listings, while the smart contract
            remains responsible for the actual credit transfer
            and settlement.
          </p>

        </div>

      </div>

    </section>
  );
}

export function SellPage() {
  const [form, setForm] = useState({
    quantity: "",
    pricePerCredit: ""
  });

  const [loading, setLoading] = useState(false);

  const {
    address,
    creditBalance,
    connect,
    refreshBalances
  } = useWallet();

  const toast = useToast();

  const availableCredits = Number(creditBalance || 0);
  const quantity = Number(form.quantity || 0);
  const price = Number(form.pricePerCredit || 0);
  const estimatedTotal = quantity * price;

  function updateField(field, value) {
    setForm({
      ...form,
      [field]: value
    });
  }

  function useMaximumCredits() {
    setForm({
      ...form,
      quantity: availableCredits > 0 ? String(availableCredits) : ""
    });
  }

  async function submit(event) {
    event.preventDefault();

    try {
      setLoading(true);

      const wallet = address || (await connect());

      const contract = await getSignerContract();

      const creditQuantity = BigInt(form.quantity);
      const priceWei = ethers.parseEther(form.pricePerCredit);

      const available = await contract.availableBalanceOf(wallet);

      if (available < creditQuantity) {
        throw new Error("You do not have enough carbon credits.");
      }

      const tx = await contract.createListing(
        creditQuantity,
        priceWei
      );

      toast.show(
        "Listing submitted. Waiting for blockchain confirmation..."
      );

      const receipt = await tx.wait();

      const eventLog = parseEvent(
        receipt,
        contract,
        "CreditsListed"
      );

      const blockchainListingId =
        eventLog?.args?.listingId?.toString();

      await api.post("/marketplace", {
        blockchainListingId,
        quantity: Number(creditQuantity),
        remainingQuantity: Number(creditQuantity),
        pricePerCredit: form.pricePerCredit,
        transactionHash: receipt.hash
      });

      await refreshBalances(wallet);

      setForm({
        quantity: "",
        pricePerCredit: ""
      });

      toast.show(
        `Listing created successfully: ${receipt.hash}`
      );

    } catch (error) {

      toast.show(
        error.message.includes("carbon credits")
          ? error.message
          : mapChainError(error),
        "danger"
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="sell-console">

      {/* ================= HEADER ================= */}

      <div className="sell-hero">

        <div>

          <div className="dashboard-eyebrow">
            <span className="live-dot"></span>
            CARBON CREDIT MARKETPLACE
          </div>

          <h1>
            Put your carbon
            <span> credits to work.</span>
          </h1>

          <p>
            Create a fixed-price blockchain listing and make
            your carbon credits available to verified companies.
          </p>

        </div>

        <div className="sell-balance-chip">

          <span>AVAILABLE TO SELL</span>

          <strong>
            {availableCredits.toLocaleString()}
            <small> CC</small>
          </strong>

        </div>

      </div>


      {/* ================= MAIN GRID ================= */}

      <div className="sell-grid">

        {/* ================= FORM ================= */}

        <div className="sell-form-panel">

          <div className="sell-panel-header">

            <div>

              <span className="sell-kicker">
                CREATE LISTING
              </span>

              <h2>
                Sell carbon credits
              </h2>

            </div>

            <div className="sell-step">
              01 / 02
            </div>

          </div>


          <form onSubmit={submit}>

            {/* Quantity */}

            <div className="sell-field">

              <div className="sell-field-label">

                <label htmlFor="sell-quantity">
                  Credits to sell
                </label>

                <span>
                  {availableCredits} CC AVAILABLE
                </span>

              </div>

              <div className="sell-input-wrap">

                <input
                  id="sell-quantity"
                  className="sell-input"
                  type="number"
                  min="1"
                  max={availableCredits || undefined}
                  placeholder="Enter quantity"
                  value={form.quantity}
                  onChange={(e) =>
                    updateField("quantity", e.target.value)
                  }
                  required
                />

                <span className="sell-input-unit">
                  CC
                </span>

              </div>

              <button
                type="button"
                className="max-button"
                onClick={useMaximumCredits}
                disabled={!availableCredits}
              >
                USE MAX
              </button>

            </div>


            {/* Price */}

            <div className="sell-field">

              <div className="sell-field-label">

                <label htmlFor="sell-price">
                  Price per credit
                </label>

                <span>
                  FIXED PRICE
                </span>

              </div>

              <div className="sell-input-wrap">

                <input
                  id="sell-price"
                  className="sell-input"
                  type="number"
                  step="0.0001"
                  min="0.0001"
                  placeholder="0.0000"
                  value={form.pricePerCredit}
                  onChange={(e) =>
                    updateField(
                      "pricePerCredit",
                      e.target.value
                    )
                  }
                  required
                />

                <span className="sell-input-unit">
                  ETH / CC
                </span>

              </div>

            </div>


            {/* Total */}

            <div className="sell-total-card">

              <div>

                <span>
                  ESTIMATED LISTING VALUE
                </span>

                <strong>
                  {estimatedTotal.toFixed(4)}
                  <small> ETH</small>
                </strong>

              </div>

              <div className="sell-total-breakdown">

                <span>
                  {quantity || 0} CC
                </span>

                <b>×</b>

                <span>
                  {price
                    ? price.toFixed(4)
                    : "0.0000"} ETH
                </span>

              </div>

            </div>


            {/* Submit */}

            <button
              className="sell-submit-button"
              disabled={
                loading ||
                !form.quantity ||
                !form.pricePerCredit ||
                !address
              }
            >

              {loading
                ? "CREATING BLOCKCHAIN LISTING..."
                : "CREATE LISTING →"}

            </button>


            {!address && (
              <div className="sell-connect-warning">

                <span>!</span>

                <p>
                  Connect your MetaMask wallet before
                  creating a marketplace listing.
                </p>

              </div>
            )}

          </form>

        </div>


        {/* ================= PREVIEW ================= */}

        <div className="sell-preview-panel">

          <div className="sell-preview-top">

            <span className="sell-kicker">
              LISTING PREVIEW
            </span>

            <span className="preview-status">
              DRAFT
            </span>

          </div>


          <div className="carbon-listing-visual">

            <div className="listing-orbit orbit-one"></div>
            <div className="listing-orbit orbit-two"></div>

            <div className="listing-core">

              <span>
                CARBON CREDIT
              </span>

              <strong>
                {quantity || "0"}
              </strong>

              <small>
                CC
              </small>

            </div>

          </div>


          <div className="preview-price">

            <span>
              ASKING PRICE
            </span>

            <strong>
              {price
                ? price.toFixed(4)
                : "0.0000"}

              <small>
                ETH / CC
              </small>
            </strong>

          </div>


          <div className="preview-summary">

            <div>

              <span>
                QUANTITY
              </span>

              <strong>
                {quantity || 0} CC
              </strong>

            </div>

            <div>

              <span>
                TOTAL
              </span>

              <strong>
                {estimatedTotal.toFixed(4)} ETH
              </strong>

            </div>

          </div>

        </div>

      </div>


      {/* ================= HOW IT WORKS ================= */}

      <div className="sell-process-panel">

        <div className="sell-process-heading">

          <div>

            <span className="sell-kicker">
              BLOCKCHAIN WORKFLOW
            </span>

            <h2>
              What happens when you list
            </h2>

          </div>

        </div>


        <div className="sell-process">

          <div className="sell-process-item">

            <div className="process-number">
              01
            </div>

            <div>

              <strong>
                Choose your credits
              </strong>

              <p>
                Select the number of available carbon credits
                you want to place on the marketplace.
              </p>

            </div>

          </div>


          <div className="process-connector"></div>


          <div className="sell-process-item">

            <div className="process-number">
              02
            </div>

            <div>

              <strong>
                Set your price
              </strong>

              <p>
                Choose a fixed ETH price for every carbon credit
                included in your listing.
              </p>

            </div>

          </div>


          <div className="process-connector"></div>


          <div className="sell-process-item">

            <div className="process-number">
              03
            </div>

            <div>

              <strong>
                Confirm in MetaMask
              </strong>

              <p>
                The CarbonChain smart contract creates the
                listing and locks the listed credits.
              </p>

            </div>

          </div>


          <div className="process-connector"></div>


          <div className="sell-process-item">

            <div className="process-number">
              04
            </div>

            <div>

              <strong>
                Receive the settlement
              </strong>

              <p>
                When another company purchases your credits,
                the smart contract handles the blockchain transfer.
              </p>

            </div>

          </div>

        </div>

      </div>


      {/* ================= SECURITY NOTE ================= */}

      <div className="sell-security-note">

        <div className="security-icon">
          ◇
        </div>

        <div>

          <strong>
            Smart-contract controlled
          </strong>

          <p>
            Your listing is created directly through the
            CarbonChain Ethereum smart contract. The application
            database stores marketplace metadata, while ownership
            and credit balances remain authoritative on-chain.
          </p>

        </div>

      </div>

    </section>
  );
}

export function EmissionsPage() {
  const [form, setForm] = useState({
    reportingPeriod: "",
    electricityUsage: "",
    fuelUsage: ""
  });

  const [emissions, setEmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingRecords, setLoadingRecords] = useState(true);

  const toast = useToast();

  async function load() {
    try {
      setLoadingRecords(true);

      const { data } = await api.get("/emissions");

      setEmissions(data.emissions || []);
    } catch {
      setEmissions([]);
    } finally {
      setLoadingRecords(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(event) {
    event.preventDefault();

    try {
      setLoading(true);

      await api.post("/emissions", form);

      setForm({
        reportingPeriod: "",
        electricityUsage: "",
        fuelUsage: ""
      });

      await load();

      toast.show("Emission record saved.");
    } catch (error) {
      toast.show(apiMessage(error), "danger");
    } finally {
      setLoading(false);
    }
  }


  /* =========================================
     SUMMARY
  ========================================= */

  const totalCO2 = emissions.reduce(
    (sum, record) => sum + Number(record.estimatedCO2 || 0),
    0
  );

  const totalElectricity = emissions.reduce(
    (sum, record) => sum + Number(record.electricityUsage || 0),
    0
  );

  const totalFuel = emissions.reduce(
    (sum, record) => sum + Number(record.fuelUsage || 0),
    0
  );

  const latestRecord =
    emissions.length > 0
      ? emissions[0]
      : null;


  /* =========================================
     CHART DATA
  ========================================= */

  const chartData = [...emissions]
    .slice(0, 8)
    .reverse()
    .map((record) => ({
      period: record.reportingPeriod,
      emissions: Number(record.estimatedCO2 || 0)
    }));


  return (
    <section className="emissions-console">

      {/* =====================================
          HERO
      ===================================== */}

      <div className="emissions-hero">

        <div>

          <div className="dashboard-eyebrow">
            <span className="live-dot"></span>
            CARBON FOOTPRINT MANAGEMENT
          </div>

          <h1>
            Measure your
            <span> emissions.</span>
            <br />
            Understand your
            <span> impact.</span>
          </h1>

          <p>
            Record operational activity and monitor estimated
            carbon emissions across your reporting periods.
          </p>

        </div>


        <div className="emissions-status-card">

          <div className="emissions-status-top">

            <span>
              REPORTING STATUS
            </span>

            <strong>
              ● ACTIVE
            </strong>

          </div>

          <div className="emissions-status-number">
            {emissions.length}
          </div>

          <p>
            Reporting records
          </p>

        </div>

      </div>


      {/* =====================================
          SUMMARY CARDS
      ===================================== */}

      <div className="emissions-stats">

        <div className="emission-stat-card featured">

          <span>
            TOTAL ESTIMATED CO₂
          </span>

          <strong>
            {totalCO2.toFixed(2)}
            <small> tCO₂e</small>
          </strong>

          <p>
            Across all recorded periods
          </p>

        </div>


        <div className="emission-stat-card">

          <span>
            ELECTRICITY
          </span>

          <strong>
            {totalElectricity.toLocaleString()}
            <small> kWh</small>
          </strong>

          <p>
            Recorded electricity usage
          </p>

        </div>


        <div className="emission-stat-card">

          <span>
            FUEL
          </span>

          <strong>
            {totalFuel.toLocaleString()}
            <small> L</small>
          </strong>

          <p>
            Recorded fuel consumption
          </p>

        </div>


        <div className="emission-stat-card">

          <span>
            LATEST PERIOD
          </span>

          <strong className="period-value">
            {latestRecord?.reportingPeriod || "—"}
          </strong>

          <p>
            Most recently recorded period
          </p>

        </div>

      </div>


      {/* =====================================
          MAIN WORKSPACE
      ===================================== */}

      <div className="emissions-workspace">


        {/* ===================================
            FORM
        =================================== */}

        <div className="emission-form-panel">

          <div className="emission-panel-header">

            <div>

              <span>
                NEW RECORD
              </span>

              <h2>
                Record emissions
              </h2>

            </div>

            <div className="panel-step">
              01 / 02
            </div>

          </div>


          <form onSubmit={submit}>

            <div className="emission-field">

              <div className="field-heading">

                <label>
                  Reporting period
                </label>

                <span>
                  REQUIRED
                </span>

              </div>

              <input
                className="emission-input"
                placeholder="e.g. 2026-Q1"
                value={form.reportingPeriod}
                onChange={(e) =>
                  setForm({
                    ...form,
                    reportingPeriod: e.target.value
                  })
                }
                required
              />

              <p>
                Enter the period represented by this report.
              </p>

            </div>


            <div className="emission-field">

              <div className="field-heading">

                <label>
                  Electricity usage
                </label>

                <span>
                  kWh
                </span>

              </div>

              <div className="emission-input-wrap">

                <input
                  className="emission-input"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={form.electricityUsage}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      electricityUsage: e.target.value
                    })
                  }
                  required
                />

                <span>
                  kWh
                </span>

              </div>

              <p>
                Total electricity consumed during the period.
              </p>

            </div>


            <div className="emission-field">

              <div className="field-heading">

                <label>
                  Fuel usage
                </label>

                <span>
                  LITERS
                </span>

              </div>

              <div className="emission-input-wrap">

                <input
                  className="emission-input"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={form.fuelUsage}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      fuelUsage: e.target.value
                    })
                  }
                  required
                />

                <span>
                  L
                </span>

              </div>

              <p>
                Total fuel consumed during the reporting period.
              </p>

            </div>


            <button
              className="emission-submit"
              type="submit"
              disabled={loading}
            >

              {loading
                ? "SAVING RECORD..."
                : "SAVE EMISSION RECORD →"}

            </button>

          </form>


          <div className="emission-notice">

            <div className="notice-icon">
              !
            </div>

            <div>

              <strong>
                Academic estimation model
              </strong>

              <p>
                CarbonChain uses configurable emission factors
                for academic demonstration. These estimates are
                not an official regulatory accounting method.
              </p>

            </div>

          </div>

        </div>


        {/* ===================================
            CHART
        =================================== */}

        <div className="emission-chart-panel">

          <div className="emission-panel-header">

            <div>

              <span>
                EMISSION OVERVIEW
              </span>

              <h2>
                CO₂ trend
              </h2>

            </div>

            <div className="chart-unit">
              tCO₂e
            </div>

          </div>


          <div className="emission-chart-area">

            {chartData.length > 0 ? (

              <ResponsiveContainer
                width="100%"
                height={300}
              >

                <BarChart data={chartData}>

                  <XAxis
                    dataKey="period"
                    tick={{
                      fill: "#758980",
                      fontSize: 11
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{
                      fill: "#758980",
                      fontSize: 11
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    cursor={{
                      fill: "rgba(168,255,62,0.03)"
                    }}
                    contentStyle={{
                      background: "#071b14",
                      border:
                        "1px solid rgba(168,255,62,0.18)",
                      borderRadius: "8px",
                      color: "#edf5ef"
                    }}
                  />

                  <Bar
                    dataKey="emissions"
                    fill="#a8ff3e"
                    radius={[5, 5, 0, 0]}
                  />

                </BarChart>

              </ResponsiveContainer>

            ) : (

              <div className="emission-chart-empty">

                <div className="chart-empty-icon">
                  CO₂
                </div>

                <span>
                  NO REPORTING DATA
                </span>

                <h3>
                  Your emissions trend will appear here.
                </h3>

                <p>
                  Add your first reporting period to begin
                  tracking estimated emissions.
                </p>

              </div>

            )}

          </div>


          <div className="chart-footer">

            <span>
              ESTIMATED OUTPUT
            </span>

            <strong>
              {totalCO2.toFixed(2)} tCO₂e
            </strong>

          </div>

        </div>

      </div>


      {/* =====================================
          RECENT RECORDS
      ===================================== */}

      <div className="emission-records-panel">

        <div className="emission-records-header">

          <div>

            <span>
              REPORTING HISTORY
            </span>

            <h2>
              Recent emission records
            </h2>

          </div>

          <span className="record-count">
            {emissions.length} RECORDS
          </span>

        </div>


        {loadingRecords ? (

          <div className="emission-loading">

            <div className="emission-loading-icon">
              CO₂
            </div>

            <strong>
              Loading reporting history
            </strong>

          </div>

        ) : (

          <div className="emission-record-table-wrap">

            <table className="emission-record-table">

              <thead>

                <tr>

                  <th>
                    PERIOD
                  </th>

                  <th>
                    ELECTRICITY
                  </th>

                  <th>
                    FUEL
                  </th>

                  <th>
                    ESTIMATED EMISSIONS
                  </th>

                </tr>

              </thead>

              <tbody>

                {emissions.map((record) => (

                  <tr key={record._id}>

                    <td>

                      <div className="period-cell">

                        <div className="period-icon">
                          ↗
                        </div>

                        <strong>
                          {record.reportingPeriod}
                        </strong>

                      </div>

                    </td>

                    <td>
                      <strong>
                        {Number(
                          record.electricityUsage || 0
                        ).toLocaleString()}
                      </strong>

                      <span className="table-unit">
                        kWh
                      </span>
                    </td>

                    <td>
                      <strong>
                        {Number(
                          record.fuelUsage || 0
                        ).toLocaleString()}
                      </strong>

                      <span className="table-unit">
                        L
                      </span>
                    </td>

                    <td>

                      <div className="co2-result">

                        <strong>
                          {Number(
                            record.estimatedCO2 || 0
                          ).toFixed(2)}
                        </strong>

                        <span>
                          tCO₂e
                        </span>

                      </div>

                    </td>

                  </tr>

                ))}


                {!emissions.length && (

                  <tr>

                    <td
                      colSpan="4"
                      className="emission-empty-cell"
                    >

                      <div className="emission-empty">

                        <div>
                          CO₂
                        </div>

                        <strong>
                          No emission records yet.
                        </strong>

                        <p>
                          Add your first reporting period
                          using the form above.
                        </p>

                      </div>

                    </td>

                  </tr>

                )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* =====================================
          HOW IT WORKS
      ===================================== */}

      <div className="emission-method-panel">

        <div className="emission-method-header">

          <div>

            <span>
              ESTIMATION METHOD
            </span>

            <h2>
              How CarbonChain estimates emissions
            </h2>

          </div>

          <span className="method-badge">
            ACADEMIC MODEL
          </span>

        </div>


        <div className="emission-method-grid">

          <div className="method-step">

            <div className="method-number">
              01
            </div>

            <div>

              <strong>
                Activity data
              </strong>

              <p>
                Record electricity consumption and fuel usage
                for a defined reporting period.
              </p>

            </div>

          </div>


          <div className="method-step">

            <div className="method-number">
              02
            </div>

            <div>

              <strong>
                Emission factors
              </strong>

              <p>
                The backend applies its configured estimation
                factors to the submitted activity data.
              </p>

            </div>

          </div>


          <div className="method-step">

            <div className="method-number">
              03
            </div>

            <div>

              <strong>
                Estimated CO₂
              </strong>

              <p>
                CarbonChain stores the resulting estimated
                emissions for reporting and visualization.
              </p>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}

export function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setLoading(true);

      const { data } = await api.get("/transactions");

      setTransactions(data.transactions || []);

    } catch {
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);


  /* ============================
     DERIVED MARKET DATA
  ============================ */

  const totalCredits = transactions.reduce(
    (sum, tx) => sum + Number(tx.creditAmount || 0),
    0
  );

  const totalVolume = transactions.reduce(
    (sum, tx) => sum + Number(tx.totalPrice || 0),
    0
  );

  const uniqueBuyers = new Set(
    transactions
      .map((tx) => tx.buyerWallet)
      .filter(Boolean)
  ).size;

  const latestTransaction =
    transactions.length > 0
      ? transactions[0]
      : null;


  return (
    <section className="transactions-console">

      {/* =================================================
          HERO
      ================================================= */}

      <div className="transactions-hero">

        <div>

          <div className="dashboard-eyebrow">

            <span className="live-dot"></span>

            BLOCKCHAIN SETTLEMENT LEDGER

          </div>

          <h1>
            Every trade,
            <span> on record.</span>
          </h1>

          <p>
            Track completed carbon-credit settlements,
            participating companies, traded quantities and
            their blockchain transaction records.
          </p>

        </div>


        <div className="ledger-status-card">

          <div className="ledger-status-top">

            <span>
              LEDGER STATUS
            </span>

            <strong>
              ● SYNCED
            </strong>

          </div>

          <div className="ledger-status-value">
            {transactions.length}
          </div>

          <p>
            Recorded settlements
          </p>

        </div>

      </div>


      {/* =================================================
          STATS
      ================================================= */}

      <div className="transaction-stats">

        <div className="transaction-stat-card">

          <span>
            TOTAL SETTLEMENTS
          </span>

          <strong>
            {transactions.length}
          </strong>

          <small>
            Completed marketplace trades
          </small>

        </div>


        <div className="transaction-stat-card">

          <span>
            CREDITS TRADED
          </span>

          <strong>
            {totalCredits.toLocaleString()}
          </strong>

          <small>
            Carbon credits settled
          </small>

        </div>


        <div className="transaction-stat-card">

          <span>
            TRADE VOLUME
          </span>

          <strong>
            {totalVolume.toFixed(4)}
            <small> ETH</small>
          </strong>

          <small>
            Recorded settlement value
          </small>

        </div>


        <div className="transaction-stat-card">

          <span>
            BUYERS
          </span>

          <strong>
            {uniqueBuyers}
          </strong>

          <small>
            Unique buyer wallets
          </small>

        </div>

      </div>


      {/* =================================================
          LEDGER HEADER
      ================================================= */}

      <div className="ledger-toolbar">

        <div>

          <span className="transaction-kicker">
            TRANSACTION HISTORY
          </span>

          <h2>
            Settlement records
          </h2>

        </div>


        <button
          className="ledger-refresh"
          onClick={load}
          disabled={loading}
        >
          ↻
          <span>
            {loading ? "SYNCING..." : "REFRESH LEDGER"}
          </span>
        </button>

      </div>


      {/* =================================================
          LATEST TRANSACTION
      ================================================= */}

      {latestTransaction && (

        <div className="latest-transaction">

          <div className="latest-icon">
            ✓
          </div>

          <div className="latest-content">

            <span>
              LATEST SETTLEMENT
            </span>

            <strong>
              {latestTransaction.creditAmount || 0} CC
              <em> transferred successfully</em>
            </strong>

          </div>

          <div className="latest-value">

            <span>
              SETTLEMENT VALUE
            </span>

            <strong>
              {Number(
                latestTransaction.totalPrice || 0
              ).toFixed(4)} ETH
            </strong>

          </div>

        </div>

      )}


      {/* =================================================
          TRANSACTION TABLE
      ================================================= */}

      <div className="transaction-ledger-panel">

        {loading ? (

          <div className="ledger-loading">

            <div className="loading-orbit">
              CC
            </div>

            <strong>
              Synchronizing blockchain ledger
            </strong>

            <p>
              Loading recorded settlement transactions...
            </p>

          </div>

        ) : (

          <div className="transaction-table-wrap">

            <table className="transaction-table">

              <thead>

                <tr>

                  <th>
                    DATE
                  </th>

                  <th>
                    BUYER
                  </th>

                  <th>
                    SELLER
                  </th>

                  <th>
                    CREDITS
                  </th>

                  <th>
                    SETTLEMENT
                  </th>

                  <th>
                    BLOCKCHAIN TX
                  </th>

                </tr>

              </thead>


              <tbody>

                {transactions.map((tx, index) => (

                  <tr key={tx._id}>

                    {/* Date */}

                    <td>

                      <div className="tx-date">

                        <strong>
                          {new Date(
                            tx.timestamp ||
                            tx.createdAt
                          ).toLocaleDateString()}
                        </strong>

                        <span>
                          {new Date(
                            tx.timestamp ||
                            tx.createdAt
                          ).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </span>

                      </div>

                    </td>


                    {/* Buyer */}

                    <td>

                      <div className="tx-party">

                        <div className="tx-party-icon buyer">
                          B
                        </div>

                        <div>

                          <strong>
                            {tx.buyerCompanyId?.companyName ||
                              "Company"}
                          </strong>

                          <span>
                            {shortAddress(
                              tx.buyerWallet
                            )}
                          </span>

                        </div>

                      </div>

                    </td>


                    {/* Seller */}

                    <td>

                      <div className="tx-party">

                        <div className="tx-party-icon seller">
                          S
                        </div>

                        <div>

                          <strong>
                            {tx.sellerCompanyId?.companyName ||
                              "Company"}
                          </strong>

                          <span>
                            {shortAddress(
                              tx.sellerWallet
                            )}
                          </span>

                        </div>

                      </div>

                    </td>


                    {/* Credits */}

                    <td>

                      <div className="tx-credit">

                        <strong>
                          {Number(
                            tx.creditAmount || 0
                          ).toLocaleString()}
                        </strong>

                        <span>
                          CC
                        </span>

                      </div>

                    </td>


                    {/* Value */}

                    <td>

                      <div className="tx-value">

                        <strong>
                          {Number(
                            tx.totalPrice || 0
                          ).toFixed(4)}
                        </strong>

                        <span>
                          ETH
                        </span>

                      </div>

                    </td>


                    {/* Blockchain transaction */}

                    <td>

                      <div className="tx-blockchain">

                        <div className="tx-confirmed">
                          <i></i>
                          CONFIRMED
                        </div>

                        <TxHash
                          value={
                            tx.blockchainTransactionHash
                          }
                        />

                      </div>

                    </td>

                  </tr>

                ))}


                {!transactions.length && (

                  <tr>

                    <td
                      colSpan="6"
                      className="transaction-empty-cell"
                    >

                      <div className="transaction-empty">

                        <div className="empty-ledger-icon">
                          CC
                        </div>

                        <span>
                          LEDGER EMPTY
                        </span>

                        <h3>
                          No transactions yet.
                        </h3>

                        <p>
                          Completed carbon-credit purchases
                          will appear here once they are settled
                          on the blockchain.
                        </p>

                      </div>

                    </td>

                  </tr>

                )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* =================================================
          BLOCKCHAIN RECORD EXPLANATION
      ================================================= */}

      <div className="transaction-explanation">

        <div className="transaction-explanation-icon">
          ◇
        </div>

        <div>

          <strong>
            Blockchain-backed transaction history
          </strong>

          <p>
            Each completed purchase is associated with a
            blockchain transaction hash. CarbonChain records
            marketplace transaction metadata in the application
            database while the actual asset transfer is performed
            by the smart contract.
          </p>

        </div>

      </div>


      {/* =================================================
          LEDGER FLOW
      ================================================= */}

      <div className="ledger-flow-panel">

        <div className="ledger-flow-heading">

          <div>

            <span className="transaction-kicker">
              TRANSACTION LIFECYCLE
            </span>

            <h2>
              From purchase to settlement
            </h2>

          </div>

          <span className="ledger-onchain">
            ON-CHAIN
          </span>

        </div>


        <div className="ledger-flow">

          <div className="ledger-flow-step">

            <div className="ledger-flow-number">
              01
            </div>

            <div>

              <strong>
                Purchase initiated
              </strong>

              <p>
                Buyer selects an active marketplace listing.
              </p>

            </div>

          </div>


          <div className="ledger-flow-line"></div>


          <div className="ledger-flow-step">

            <div className="ledger-flow-number">
              02
            </div>

            <div>

              <strong>
                MetaMask confirms
              </strong>

              <p>
                The buyer signs the Ethereum transaction.
              </p>

            </div>

          </div>


          <div className="ledger-flow-line"></div>


          <div className="ledger-flow-step">

            <div className="ledger-flow-number">
              03
            </div>

            <div>

              <strong>
                Smart contract settles
              </strong>

              <p>
                Carbon credits and ETH are transferred
                according to the listing.
              </p>

            </div>

          </div>


          <div className="ledger-flow-line"></div>


          <div className="ledger-flow-step">

            <div className="ledger-flow-number">
              04
            </div>

            <div>

              <strong>
                Record indexed
              </strong>

              <p>
                The transaction hash and settlement details
                become part of the application ledger.
              </p>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}

export function ProfilePage() {
  const { user } = useAuth();

  const company = user?.company || {};

  const verificationStatus =
    company.verificationStatus || "PENDING";

  const isVerified =
    verificationStatus.toUpperCase() === "VERIFIED";

  const walletAddress =
    company.walletAddress || "";

  const walletConnected = Boolean(walletAddress);

  return (
    <section className="profile-console">

      {/* =========================================
          HERO
      ========================================= */}

      <div className="profile-hero">

        <div>

          <div className="dashboard-eyebrow">
            <span className="live-dot"></span>
            COMPANY IDENTITY
          </div>

          <h1>
            Your company.
            <br />
            <span>On-chain identity.</span>
          </h1>

          <p>
            Manage and review the organization identity
            associated with your CarbonChain account and
            blockchain wallet.
          </p>

        </div>


        <div
          className={`profile-status-card ${
            isVerified ? "verified" : ""
          }`}
        >

          <div className="profile-status-top">

            <span>
              VERIFICATION STATUS
            </span>

            <strong>
              ● {verificationStatus.toUpperCase()}
            </strong>

          </div>

          <div className="profile-status-main">

            <div className="profile-status-icon">
              {isVerified ? "✓" : "!"}
            </div>

            <div>

              <strong>
                {isVerified
                  ? "Verified organization"
                  : "Verification required"}
              </strong>

              <p>
                {isVerified
                  ? "Your organization is authorized to participate in the CarbonChain marketplace."
                  : "Your organization is waiting for administrator verification."}
              </p>

            </div>

          </div>

        </div>

      </div>


      {/* =========================================
          IDENTITY SUMMARY
      ========================================= */}

      <div className="profile-summary-grid">

        <div className="profile-summary-card">

          <span>
            ORGANIZATION
          </span>

          <strong>
            {company.companyName || "—"}
          </strong>

          <p>
            Registered company name
          </p>

        </div>


        <div className="profile-summary-card">

          <span>
            INDUSTRY
          </span>

          <strong>
            {company.industry || "—"}
          </strong>

          <p>
            Organization sector
          </p>

        </div>


        <div className="profile-summary-card">

          <span>
            ACCOUNT ROLE
          </span>

          <strong>
            COMPANY
          </strong>

          <p>
            CarbonChain participant
          </p>

        </div>


        <div className="profile-summary-card">

          <span>
            NETWORK
          </span>

          <strong>
            HARDHAT LOCAL
          </strong>

          <p>
            Ethereum-compatible academic network
          </p>

        </div>

      </div>


      {/* =========================================
          MAIN PROFILE WORKSPACE
      ========================================= */}

      <div className="profile-workspace">


        {/* =======================================
            COMPANY INFORMATION
        ======================================= */}

        <div className="profile-panel">

          <div className="profile-panel-header">

            <div>

              <span>
                ORGANIZATION RECORD
              </span>

              <h2>
                Company information
              </h2>

            </div>

            <div className="profile-panel-code">
              ID / 01
            </div>

          </div>


          <div className="profile-info-list">

            <div className="profile-info-row">

              <div className="profile-info-icon">
                ◇
              </div>

              <div className="profile-info-content">

                <span>
                  COMPANY NAME
                </span>

                <strong>
                  {company.companyName || "Not available"}
                </strong>

              </div>

            </div>


            <div className="profile-info-row">

              <div className="profile-info-icon">
                ◈
              </div>

              <div className="profile-info-content">

                <span>
                  INDUSTRY
                </span>

                <strong>
                  {company.industry || "Not specified"}
                </strong>

              </div>

            </div>


            <div className="profile-info-row">

              <div className="profile-info-icon">
                ✓
              </div>

              <div className="profile-info-content">

                <span>
                  VERIFICATION
                </span>

                <strong
                  className={
                    isVerified
                      ? "profile-green-text"
                      : ""
                  }
                >
                  {verificationStatus}
                </strong>

              </div>

            </div>

          </div>

        </div>


        {/* =======================================
            BLOCKCHAIN IDENTITY
        ======================================= */}

        <div className="profile-panel blockchain-profile-panel">

          <div className="profile-panel-header">

            <div>

              <span>
                BLOCKCHAIN IDENTITY
              </span>

              <h2>
                Wallet identity
              </h2>

            </div>

            <div className="profile-chain-badge">
              31337
            </div>

          </div>


          <div className="wallet-identity-visual">

            <div className="wallet-orbit wallet-orbit-one"></div>
            <div className="wallet-orbit wallet-orbit-two"></div>
            <div className="wallet-core">
              CC
            </div>

          </div>


          <div className="wallet-identity-status">

            <div
              className={`identity-dot ${
                walletConnected ? "active" : ""
              }`}
            ></div>

            <div>

              <strong>
                {walletConnected
                  ? "Wallet identity registered"
                  : "Wallet identity not connected"}
              </strong>

              <p>
                {walletConnected
                  ? "This address identifies your organization on the CarbonChain blockchain."
                  : "Connect a MetaMask wallet to associate a blockchain identity with your organization."}
              </p>

            </div>

          </div>


          <div className="wallet-address-box">

            <span>
              WALLET ADDRESS
            </span>

            <strong>
              {walletAddress || "Not connected"}
            </strong>

          </div>

        </div>

      </div>


      {/* =========================================
          VERIFICATION + BLOCKCHAIN EXPLANATION
      ========================================= */}

      <div className="profile-explanation-grid">


        <div className="profile-explanation-card">

          <div className="explanation-number">
            01
          </div>

          <div>

            <span>
              ADMIN VERIFICATION
            </span>

            <h3>
              Why verification matters
            </h3>

            <p>
              CarbonChain uses administrator verification to
              control which organizations can participate in
              the carbon-credit marketplace.
            </p>

          </div>

        </div>


        <div className="profile-explanation-card">

          <div className="explanation-number">
            02
          </div>

          <div>

            <span>
              SMART CONTRACT
            </span>

            <h3>
              Your wallet represents ownership
            </h3>

            <p>
              Carbon-credit balances and blockchain ownership
              are maintained by the CarbonChain smart contract,
              while company information is maintained by the
              application backend.
            </p>

          </div>

        </div>


        <div className="profile-explanation-card">

          <div className="explanation-number">
            03
          </div>

          <div>

            <span>
              ACADEMIC NETWORK
            </span>

            <h3>
              Local Ethereum environment
            </h3>

            <p>
              This academic prototype currently operates on
              the local Hardhat Ethereum-compatible network
              using chain ID 31337.
            </p>

          </div>

        </div>

      </div>


      {/* =========================================
          ACCOUNT ARCHITECTURE
      ========================================= */}

      <div className="profile-architecture">

        <div className="profile-architecture-header">

          <div>

            <span>
              IDENTITY ARCHITECTURE
            </span>

            <h2>
              How your CarbonChain identity works
            </h2>

          </div>

          <span className="architecture-badge">
            HYBRID MODEL
          </span>

        </div>


        <div className="architecture-flow">

          <div className="architecture-node">

            <div className="architecture-icon">
              01
            </div>

            <strong>
              Company account
            </strong>

            <p>
              Your organization profile and authentication
              are managed by the CarbonChain application.
            </p>

          </div>


          <div className="architecture-connector">
            →
          </div>


          <div className="architecture-node">

            <div className="architecture-icon">
              02
            </div>

            <strong>
              MetaMask wallet
            </strong>

            <p>
              Your Ethereum-compatible wallet provides the
              blockchain identity used for transactions.
            </p>

          </div>


          <div className="architecture-connector">
            →
          </div>


          <div className="architecture-node">

            <div className="architecture-icon">
              03
            </div>

            <strong>
              Smart contract
            </strong>

            <p>
              The blockchain maintains authoritative carbon
              credit ownership and transfer records.
            </p>

          </div>

        </div>

      </div>


      {/* =========================================
          ACADEMIC NOTICE
      ========================================= */}

      <div className="profile-notice">

        <div className="profile-notice-icon">
          !
        </div>

        <div>

          <strong>
            Academic blockchain environment
          </strong>

          <p>
            CarbonChain is an academic prototype operating on
            a local Hardhat network. Carbon credits shown by the
            application represent simulated assets and are not
            officially certified carbon credits.
          </p>

        </div>

      </div>

    </section>
  );
}

function TransactionTable({ transactions }) {
  return (
    <div className="table-responsive">
      <table className="table align-middle">
        <thead><tr><th>Date</th><th>Buyer</th><th>Seller</th><th>Credits</th><th>Total</th><th>Tx</th></tr></thead>
        <tbody>
          {transactions.map((tx) => (
            <tr key={tx._id}>
              <td>{new Date(tx.timestamp || tx.createdAt).toLocaleString()}</td>
              <td>{tx.buyerCompanyId?.companyName || shortAddress(tx.buyerWallet)}</td>
              <td>{tx.sellerCompanyId?.companyName || shortAddress(tx.sellerWallet)}</td>
              <td>{tx.creditAmount}</td>
              <td>{tx.totalPrice} ETH</td>
              <td><TxHash value={tx.blockchainTransactionHash} /></td>
            </tr>
          ))}
          {!transactions.length && <tr><td colSpan="6" className="text-center text-muted py-4">No transactions yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function TransactionLikeRows({ rows, empty }) {
  return (
    <table className="table">
      <tbody>
        {rows.map((row, index) => <tr key={index}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>)}
        {!rows.length && <tr><td className="text-center text-muted py-4">{empty}</td></tr>}
      </tbody>
    </table>
  );
}
