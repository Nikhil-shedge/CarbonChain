import { useEffect, useState } from "react";
import { getSignerContract, mapChainError } from "../services/contract";
import { api, apiMessage } from "../services/api";
import { StatCard } from "../components/StatCard";
import { TxHash } from "../components/TxHash";
import { useToast } from "../context/ToastContext";
import { useWallet } from "../context/WalletContext";
import { shortAddress } from "../utils/format";

export function AdminDashboard() {
  const [stats, setStats] = useState({});

  useEffect(() => {
    api
      .get("/admin/dashboard")
      .then(({ data }) => setStats(data.statistics))
      .catch(() => {});
  }, []);

  const totalCompanies = stats.totalCompanies || 0;
  const verifiedCompanies = stats.verifiedCompanies || 0;
  const pendingCompanies = stats.pendingCompanies || 0;
  const creditsAllocated = stats.totalCreditsAllocated || 0;
  const creditsTraded = stats.totalCreditsTraded || 0;
  const activeListings = stats.activeListings || 0;

  const verificationRate =
    totalCompanies > 0
      ? Math.round((verifiedCompanies / totalCompanies) * 100)
      : 0;

  return (
    <section className="admin-dashboard">

      {/* =====================================================
          HEADER
      ====================================================== */}

      <div className="admin-hero">
        <div>
          <div className="admin-eyebrow">
            <span className="pulse-dot" />
            CARBONCHAIN CONTROL CENTER
          </div>

          <h1>
            Carbon market
            <span className="lime-text"> intelligence.</span>
          </h1>

          <p className="admin-hero-subtitle">
            Monitor companies, carbon assets and decentralized
            marketplace activity from one control center.
          </p>
        </div>

        <div className="network-status">
          <div className="network-status-dot">
            <span className="pulse-dot" />
          </div>

          <div>
            <span className="network-label">NETWORK</span>
            <strong>HARDHAT LOCAL</strong>
            <small>CHAIN 31337 · ONLINE</small>
          </div>
        </div>
      </div>


      {/* =====================================================
          KEY METRICS
      ====================================================== */}

      <div className="admin-metrics">

        <div className="admin-metric-card featured">
          <div className="metric-top">
            <span className="metric-icon">◈</span>
            <span className="metric-label">CARBON ASSETS</span>
          </div>

          <div className="metric-number">
            {creditsAllocated.toLocaleString()}
          </div>

          <div className="metric-bottom">
            <span>Total credits allocated</span>
            <span className="metric-accent">tCO₂e</span>
          </div>

          <div className="metric-glow" />
        </div>


        <div className="admin-metric-card">
          <div className="metric-top">
            <span className="metric-icon">◎</span>
            <span className="metric-label">COMPANIES</span>
          </div>

          <div className="metric-number">
            {totalCompanies}
          </div>

          <div className="metric-bottom">
            <span>Registered organizations</span>
            <span className="metric-accent">
              {verifiedCompanies} verified
            </span>
          </div>
        </div>


        <div className="admin-metric-card">
          <div className="metric-top">
            <span className="metric-icon">↗</span>
            <span className="metric-label">TRADING VOLUME</span>
          </div>

          <div className="metric-number">
            {creditsTraded.toLocaleString()}
          </div>

          <div className="metric-bottom">
            <span>Credits traded</span>
            <span className="metric-accent">ON-CHAIN</span>
          </div>
        </div>


        <div className="admin-metric-card">
          <div className="metric-top">
            <span className="metric-icon">◇</span>
            <span className="metric-label">MARKET</span>
          </div>

          <div className="metric-number">
            {activeListings}
          </div>

          <div className="metric-bottom">
            <span>Active listings</span>
            <span className="metric-accent">LIVE</span>
          </div>
        </div>

      </div>


      {/* =====================================================
          ANALYTICS ROW
      ====================================================== */}

      <div className="admin-content-grid">

        {/* PLATFORM OVERVIEW */}

        <div className="admin-panel platform-panel">

          <div className="panel-heading">
            <div>
              <span className="section-kicker">PLATFORM OVERVIEW</span>
              <h2>Carbon ecosystem</h2>
            </div>

            <span className="live-badge">
              <span className="pulse-dot" />
              LIVE
            </span>
          </div>

          <div className="ecosystem-visual">

            <div className="ecosystem-ring">
              <div className="ecosystem-core">
                <span>CC</span>
                <strong>LIVE</strong>
              </div>

              <div className="orbit orbit-one">
                <span>ETH</span>
              </div>

              <div className="orbit orbit-two">
                <span>CO₂</span>
              </div>

              <div className="orbit orbit-three">
                <span>CC</span>
              </div>
            </div>

            <div className="ecosystem-copy">
              <div className="ecosystem-stat">
                <span>Verification rate</span>
                <strong>{verificationRate}%</strong>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${verificationRate}%` }}
                />
              </div>

              <div className="ecosystem-stat">
                <span>Pending companies</span>
                <strong>{pendingCompanies}</strong>
              </div>

              <div className="ecosystem-stat">
                <span>Active marketplace</span>
                <strong>{activeListings} listings</strong>
              </div>
            </div>

          </div>

        </div>


        {/* SYSTEM HEALTH */}

        <div className="admin-panel health-panel">

          <div className="panel-heading">
            <div>
              <span className="section-kicker">SYSTEM STATUS</span>
              <h2>Infrastructure</h2>
            </div>
          </div>

          <div className="health-list">

            <div className="health-item">
              <div className="health-indicator online">
                ✓
              </div>

              <div>
                <strong>Ethereum Network</strong>
                <span>Hardhat Local · 31337</span>
              </div>

              <b>ONLINE</b>
            </div>


            <div className="health-item">
              <div className="health-indicator online">
                ✓
              </div>

              <div>
                <strong>Smart Contract</strong>
                <span>CarbonChain.sol</span>
              </div>

              <b>ACTIVE</b>
            </div>


            <div className="health-item">
              <div className="health-indicator online">
                ✓
              </div>

              <div>
                <strong>Database</strong>
                <span>MongoDB</span>
              </div>

              <b>ONLINE</b>
            </div>


            <div className="health-item">
              <div className="health-indicator online">
                ✓
              </div>

              <div>
                <strong>Application API</strong>
                <span>CarbonChain Backend</span>
              </div>

              <b>ONLINE</b>
            </div>

          </div>

        </div>

      </div>


      {/* =====================================================
          ADMIN OPERATIONS
      ====================================================== */}

      <div className="admin-panel operations-panel">

        <div className="panel-heading">
          <div>
            <span className="section-kicker">ADMIN OPERATIONS</span>
            <h2>Platform activity</h2>
          </div>

          <span className="operation-count">
            {totalCompanies} organizations
          </span>
        </div>


        <div className="operation-grid">

          <div className="operation-card">
            <div className="operation-number">
              {pendingCompanies}
            </div>

            <div className="operation-info">
              <strong>Pending verification</strong>
              <span>
                Companies waiting for administrator approval.
              </span>
            </div>

            <div className="operation-arrow">→</div>
          </div>


          <div className="operation-card">
            <div className="operation-number">
              {creditsAllocated.toLocaleString()}
            </div>

            <div className="operation-info">
              <strong>Carbon credits issued</strong>
              <span>
                Assets allocated through the smart contract.
              </span>
            </div>

            <div className="operation-arrow">→</div>
          </div>


          <div className="operation-card">
            <div className="operation-number">
              {creditsTraded.toLocaleString()}
            </div>

            <div className="operation-info">
              <strong>Credits exchanged</strong>
              <span>
                Carbon assets transferred between companies.
              </span>
            </div>

            <div className="operation-arrow">→</div>
          </div>

        </div>

      </div>


      {/* =====================================================
          BLOCKCHAIN PIPELINE
      ====================================================== */}

      <div className="blockchain-strip">

        <div className="blockchain-title">
          <span className="section-kicker">CARBONCHAIN PROTOCOL</span>
          <strong>DECENTRALIZED ASSET FLOW</strong>
        </div>

        <div className="blockchain-flow">

          <div className="flow-node">
            <span>01</span>
            <strong>VERIFY</strong>
            <small>Company</small>
          </div>

          <div className="flow-line" />

          <div className="flow-node">
            <span>02</span>
            <strong>ALLOCATE</strong>
            <small>Carbon credits</small>
          </div>

          <div className="flow-line" />

          <div className="flow-node">
            <span>03</span>
            <strong>LIST</strong>
            <small>Marketplace</small>
          </div>

          <div className="flow-line" />

          <div className="flow-node">
            <span>04</span>
            <strong>TRADE</strong>
            <small>Smart contract</small>
          </div>

          <div className="flow-line" />

          <div className="flow-node active">
            <span>05</span>
            <strong>SETTLE</strong>
            <small>Blockchain</small>
          </div>

        </div>

      </div>

    </section>
  );
}

export function AdminCompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loadingId, setLoadingId] = useState("");
  const [search, setSearch] = useState("");

  const toast = useToast();
  const { connect } = useWallet();

  async function load() {
    const { data } = await api.get("/companies");
    setCompanies(data.companies);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function decide(company, verified) {
    try {
      setLoadingId(company._id);

      await connect();

      const contract = await getSignerContract();

      const tx = await contract.setCompanyVerification(
        company.walletAddress,
        verified
      );

      toast.show(
        verified
          ? "Verification transaction submitted."
          : "Rejection transaction submitted."
      );

      await tx.wait();

      if (verified) {
        await api.patch(`/companies/${company._id}/verify`, {
          notes: "Verified by admin",
        });
      } else {
        await api.patch(`/companies/${company._id}/reject`, {
          notes: "Rejected by admin",
        });
      }

      await load();

      toast.show(
        verified
          ? "Company verified on-chain and off-chain."
          : "Company rejected."
      );
    } catch (error) {
      toast.show(mapChainError(error), "danger");
    } finally {
      setLoadingId("");
    }
  }

  const filteredCompanies = companies.filter((company) => {
    const query = search.toLowerCase();

    return (
      company.companyName?.toLowerCase().includes(query) ||
      company.industry?.toLowerCase().includes(query) ||
      company.walletAddress?.toLowerCase().includes(query) ||
      company.verificationStatus?.toLowerCase().includes(query)
    );
  });

  const totalCompanies = companies.length;

  const verifiedCompanies = companies.filter(
    (company) => company.verificationStatus === "VERIFIED"
  ).length;

  const pendingCompanies = companies.filter(
    (company) => company.verificationStatus === "PENDING"
  ).length;

  const rejectedCompanies = companies.filter(
    (company) => company.verificationStatus === "REJECTED"
  ).length;

  function getInitials(name = "") {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  }

  function getStatusClass(status) {
    if (status === "VERIFIED") return "company-status verified";
    if (status === "REJECTED") return "company-status rejected";
    return "company-status pending";
  }

  return (
    <section className="companies-center">

      {/* =====================================================
          HEADER
      ====================================================== */}

      <div className="companies-hero">

        <div>
          <div className="admin-eyebrow">
            <span className="pulse-dot" />
            ORGANIZATION MANAGEMENT
          </div>

          <h1>
            Company
            <span className="lime-text"> verification.</span>
          </h1>

          <p>
            Review organizations entering the CarbonChain ecosystem,
            verify their blockchain identity and manage trading access.
          </p>
        </div>

        <div className="company-total-badge">
          <span>TOTAL ORGANIZATIONS</span>
          <strong>{totalCompanies}</strong>
        </div>

      </div>


      {/* =====================================================
          SUMMARY
      ====================================================== */}

      <div className="company-summary">

        <div className="company-summary-card">
          <div className="summary-icon">◎</div>

          <div>
            <span>ALL COMPANIES</span>
            <strong>{totalCompanies}</strong>
          </div>
        </div>


        <div className="company-summary-card verified-summary">
          <div className="summary-icon">✓</div>

          <div>
            <span>VERIFIED</span>
            <strong>{verifiedCompanies}</strong>
          </div>
        </div>


        <div className="company-summary-card pending-summary">
          <div className="summary-icon">◷</div>

          <div>
            <span>PENDING REVIEW</span>
            <strong>{pendingCompanies}</strong>
          </div>
        </div>


        <div className="company-summary-card rejected-summary">
          <div className="summary-icon">×</div>

          <div>
            <span>REJECTED</span>
            <strong>{rejectedCompanies}</strong>
          </div>
        </div>

      </div>


      {/* =====================================================
          SEARCH / TOOLBAR
      ====================================================== */}

      <div className="company-toolbar">

        <div className="company-toolbar-title">
          <span className="section-kicker">VERIFICATION QUEUE</span>
          <strong>
            {filteredCompanies.length} organization
            {filteredCompanies.length !== 1 ? "s" : ""}
          </strong>
        </div>

        <div className="company-search">
          <span>⌕</span>

          <input
            type="text"
            placeholder="Search company, industry or wallet..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

      </div>


      {/* =====================================================
          COMPANY CARDS
      ====================================================== */}

      <div className="company-grid">

        {filteredCompanies.map((company) => {

          const isLoading = loadingId === company._id;
          const isVerified = company.verificationStatus === "VERIFIED";
          const isPending = company.verificationStatus === "PENDING";

          return (
            <article
              className={`company-card ${
                isVerified ? "company-card-verified" : ""
              } ${isPending ? "company-card-pending" : ""}`}
              key={company._id}
            >

              {/* Card header */}

              <div className="company-card-header">

                <div className="company-identity">

                  <div className="company-avatar">
                    {getInitials(company.companyName)}
                  </div>

                  <div>
                    <h2>{company.companyName}</h2>

                    <span className="company-industry">
                      {company.industry || "Industry not specified"}
                    </span>
                  </div>

                </div>

                <span className={getStatusClass(company.verificationStatus)}>
                  <span className="status-dot" />
                  {company.verificationStatus}
                </span>

              </div>


              {/* Wallet */}

              <div className="company-wallet">

                <div className="company-wallet-heading">
                  <span>BLOCKCHAIN IDENTITY</span>
                  <span>ETHEREUM</span>
                </div>

                <div className="wallet-address">
                  <span className="wallet-symbol">◆</span>

                  <code>
                    {shortAddress(company.walletAddress)}
                  </code>
                </div>

              </div>


              {/* Verification information */}

              <div className="company-card-details">

                <div>
                  <span>TRADING ACCESS</span>

                  <strong className={isVerified ? "access-on" : "access-off"}>
                    {isVerified ? "ENABLED" : "RESTRICTED"}
                  </strong>
                </div>

                <div>
                  <span>ON-CHAIN STATUS</span>

                  <strong className={isVerified ? "access-on" : "access-off"}>
                    {isVerified ? "VERIFIED" : "PENDING"}
                  </strong>
                </div>

              </div>


              {/* Actions */}

              <div className="company-actions">

                <button
                  className="company-verify-btn"
                  disabled={isLoading || isVerified}
                  onClick={() => decide(company, true)}
                >
                  {isLoading
                    ? "PROCESSING..."
                    : isVerified
                      ? "✓ VERIFIED"
                      : "VERIFY COMPANY"}
                </button>

                <button
                  className="company-reject-btn"
                  disabled={isLoading || company.verificationStatus === "REJECTED"}
                  onClick={() => decide(company, false)}
                >
                  {isLoading
                    ? "..."
                    : company.verificationStatus === "REJECTED"
                      ? "REJECTED"
                      : "REJECT"}
                </button>

              </div>


              {/* Blockchain indicator */}

              <div className="company-chain-footer">

                <span>
                  <span className="pulse-dot" />
                  SMART CONTRACT ACCESS
                </span>

                <span>CARBONCHAIN</span>

              </div>

            </article>
          );
        })}


        {/* Empty state */}

        {!filteredCompanies.length && (

          <div className="company-empty">

            <div className="empty-orbit">
              ◈
            </div>

            <h2>
              {search
                ? "No organizations found"
                : "Verification queue is clear"}
            </h2>

            <p>
              {search
                ? "Try a different company name, industry or wallet address."
                : "There are currently no organizations waiting for review."}
            </p>

            {search && (
              <button
                className="clear-search-btn"
                onClick={() => setSearch("")}
              >
                Clear search
              </button>
            )}

          </div>

        )}

      </div>

    </section>
  );
}

export function AdminCreditsPage() {
  const [companies, setCompanies] = useState([]);
  const [form, setForm] = useState({
    companyId: "",
    amount: "",
  });
  const [loading, setLoading] = useState(false);

  const toast = useToast();
  const { connect } = useWallet();

  useEffect(() => {
    api
      .get("/companies")
      .then(({ data }) => {
        const verified = data.companies.filter(
          (company) => company.verificationStatus === "VERIFIED"
        );

        setCompanies(verified);

        setForm((current) => ({
          ...current,
          companyId: verified[0]?._id || "",
        }));
      })
      .catch(() => {});
  }, []);

  const selectedCompany = companies.find(
    (company) => company._id === form.companyId
  );

  const amount = Number(form.amount) || 0;

  async function submit(event) {
    event.preventDefault();

    if (!selectedCompany || amount <= 0) return;

    try {
      setLoading(true);

      await connect();

      const contract = await getSignerContract();

      const tx = await contract.allocateCredits(
        selectedCompany.walletAddress,
        BigInt(form.amount)
      );

      toast.show(
        "Carbon asset issuance submitted. Waiting for blockchain confirmation..."
      );

      const receipt = await tx.wait();

      toast.show(
        `Successfully issued ${form.amount} carbon credits. TX: ${receipt.hash}`
      );

      setForm((current) => ({
        ...current,
        amount: "",
      }));
    } catch (error) {
      toast.show(mapChainError(error), "danger");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="allocation-center">

      {/* =====================================================
          HEADER
      ====================================================== */}

      <div className="allocation-hero">

        <div>
          <div className="admin-eyebrow">
            <span className="pulse-dot" />
            CARBON ASSET MANAGEMENT
          </div>

          <h1>
            Issue carbon
            <span className="lime-text"> assets.</span>
          </h1>

          <p>
            Allocate verified carbon credits directly to approved
            organization wallets through the CarbonChain smart contract.
          </p>
        </div>

        <div className="network-card">

          <div className="network-card-top">
            <span>NETWORK</span>

            <span className="network-online">
              <span className="pulse-dot" />
              ONLINE
            </span>
          </div>

          <strong>HARDHAT LOCAL</strong>

          <div className="network-chain">
            CHAIN 31337 · ETHEREUM
          </div>

        </div>

      </div>


      {/* =====================================================
          MAIN GRID
      ====================================================== */}

      <div className="allocation-layout">

        {/* ===================================================
            ISSUANCE FORM
        ==================================================== */}

        <form
          className="allocation-panel"
          onSubmit={submit}
        >

          <div className="allocation-panel-header">

            <div>
              <span className="section-kicker">
                BLOCKCHAIN ISSUANCE
              </span>

              <h2>Issue Carbon Credits</h2>
            </div>

            <div className="asset-badge">
              CC
            </div>

          </div>


          {/* Recipient */}

          <div className="allocation-field">

            <label>
              RECIPIENT ORGANIZATION
            </label>

            <select
              value={form.companyId}
              onChange={(event) =>
                setForm({
                  ...form,
                  companyId: event.target.value,
                })
              }
              required
            >
              {companies.map((company) => (
                <option
                  key={company._id}
                  value={company._id}
                >
                  {company.companyName}
                </option>
              ))}
            </select>

          </div>


          {/* Selected wallet */}

          {selectedCompany && (
            <div className="recipient-wallet">

              <div className="recipient-wallet-label">
                <span>RECIPIENT WALLET</span>
                <span>VERIFIED</span>
              </div>

              <div className="recipient-wallet-address">

                <span className="wallet-symbol">
                  ◆
                </span>

                <code>
                  {selectedCompany.walletAddress}
                </code>

              </div>

              <div className="recipient-company-meta">

                <span>
                  {selectedCompany.industry || "Industry not specified"}
                </span>

                <span>
                  SMART CONTRACT ACCESS ENABLED
                </span>

              </div>

            </div>
          )}


          {/* Amount */}

          <div className="allocation-field">

            <div className="allocation-label-row">

              <label>
                CREDIT QUANTITY
              </label>

              <span>
                1 CREDIT = 1 tCO₂e
              </span>

            </div>

            <div className="credit-input">

              <input
                type="number"
                min="1"
                step="1"
                placeholder="100"
                value={form.amount}
                onChange={(event) =>
                  setForm({
                    ...form,
                    amount: event.target.value,
                  })
                }
                required
              />

              <span>CC</span>

            </div>

          </div>


          {/* Preview */}

          <div className="issuance-preview">

            <div>
              <span>ASSET QUANTITY</span>
              <strong>
                {amount.toLocaleString()}
              </strong>
              <small>carbon credits</small>
            </div>

            <div className="preview-arrow">
              →
            </div>

            <div>
              <span>CO₂ REPRESENTATION</span>
              <strong>
                {amount.toLocaleString()}
              </strong>
              <small>tCO₂e</small>
            </div>

          </div>


          {/* Submit */}

          <button
            type="submit"
            className="issue-credits-btn"
            disabled={
              loading ||
              !companies.length ||
              !selectedCompany ||
              amount <= 0
            }
          >
            {loading
              ? "ISSUING ASSET..."
              : "ISSUE ASSET ON BLOCKCHAIN →"}
          </button>


          {/* Blockchain footer */}

          <div className="issuance-footer">

            <span>
              <span className="pulse-dot" />
              SMART CONTRACT
            </span>

            <span>
              IMMUTABLE
            </span>

            <span>
              ETHEREUM
            </span>

          </div>

        </form>


        {/* ===================================================
            INFORMATION PANEL
        ==================================================== */}

        <aside className="allocation-info">

          <div className="allocation-info-header">

            <span className="section-kicker">
              PROTOCOL FLOW
            </span>

            <h2>
              From verification
              <br />
              to <span className="lime-text">ownership.</span>
            </h2>

          </div>


          <div className="issuance-steps">

            <div className="issuance-step active">

              <div className="step-number">
                01
              </div>

              <div>
                <strong>Company verified</strong>

                <p>
                  Only organizations approved by the
                  administrator can receive carbon assets.
                </p>
              </div>

            </div>


            <div className="step-line" />


            <div className="issuance-step active">

              <div className="step-number">
                02
              </div>

              <div>
                <strong>Credits issued</strong>

                <p>
                  The administrator sends the allocation
                  transaction to the CarbonChain smart contract.
                </p>
              </div>

            </div>


            <div className="step-line" />


            <div className="issuance-step">

              <div className="step-number">
                03
              </div>

              <div>
                <strong>Wallet ownership</strong>

                <p>
                  The organization's blockchain wallet becomes
                  the authoritative owner of the allocated credits.
                </p>
              </div>

            </div>

          </div>


          <div className="allocation-warning">

            <div className="warning-icon">
              !
            </div>

            <div>

              <strong>Academic prototype</strong>

              <p>
                These credits represent simulated carbon assets
                for this academic project. They are not officially
                certified carbon credits.
              </p>

            </div>

          </div>

        </aside>

      </div>


      {/* =====================================================
          SECURITY / SOURCE OF TRUTH
      ====================================================== */}

      <div className="allocation-bottom">

        <div>
          <span className="bottom-icon">◆</span>

          <div>
            <strong>ON-CHAIN SOURCE OF TRUTH</strong>

            <p>
              Credit balances are maintained by the
              CarbonChain smart contract.
            </p>
          </div>
        </div>


        <div>
          <span className="bottom-icon">◇</span>

          <div>
            <strong>OFF-CHAIN DATA</strong>

            <p>
              MongoDB stores organization and application
              metadata, not authoritative credit balances.
            </p>
          </div>
        </div>


        <div>
          <span className="bottom-icon">✓</span>

          <div>
            <strong>VERIFIED RECIPIENTS</strong>

            <p>
              Only blockchain-verified organizations appear
              in the allocation list.
            </p>
          </div>
        </div>

      </div>

    </section>
  );
}

export function AdminMarketplacePage() {
  const [listings, setListings] = useState([]);

  useEffect(() => {
    api
      .get("/marketplace")
      .then(({ data }) => setListings(data.listings))
      .catch(() => {});
  }, []);

  const activeListings = listings.filter(
    (listing) =>
      listing.status === "ACTIVE" ||
      listing.status === "OPEN"
  );

  const totalListed = activeListings.reduce(
    (sum, listing) =>
      sum + Number(listing.remainingQuantity || 0),
    0
  );

  const totalVolume = activeListings.reduce(
    (sum, listing) =>
      sum +
      Number(listing.remainingQuantity || 0) *
        Number(listing.pricePerCredit || 0),
    0
  );

  return (
    <section className="marketplace-console">

      {/* =====================================================
          HERO
      ====================================================== */}

      <div className="marketplace-hero">

        <div>

          <div className="admin-eyebrow">
            <span className="pulse-dot" />
            DECENTRALIZED CARBON EXCHANGE
          </div>

          <h1>
            Carbon
            <span className="lime-text"> marketplace.</span>
          </h1>

          <p>
            Monitor live carbon-credit listings and on-chain
            trading activity across verified organizations.
          </p>

        </div>

        <div className="market-live-card">

          <div className="market-live-top">
            <span>MARKET STATUS</span>

            <span className="market-online">
              <span className="pulse-dot" />
              LIVE
            </span>
          </div>

          <strong>CARBONCHAIN EXCHANGE</strong>

          <small>
            ETHEREUM · FIXED PRICE
          </small>

        </div>

      </div>


      {/* =====================================================
          MARKET STATS
      ====================================================== */}

      <div className="market-stats">

        <div className="market-stat featured">

          <div className="market-stat-top">
            <span>AVAILABLE SUPPLY</span>
            <span className="stat-symbol">◆</span>
          </div>

          <strong>
            {totalListed.toLocaleString()}
          </strong>

          <small>
            carbon credits currently listed
          </small>

        </div>


        <div className="market-stat">

          <div className="market-stat-top">
            <span>ACTIVE LISTINGS</span>
            <span className="stat-symbol">◉</span>
          </div>

          <strong>
            {activeListings.length}
          </strong>

          <small>
            organizations selling
          </small>

        </div>


        <div className="market-stat">

          <div className="market-stat-top">
            <span>MARKET VALUE</span>
            <span className="stat-symbol">↗</span>
          </div>

          <strong>
            {totalVolume.toFixed(3)}
          </strong>

          <small>
            ETH listed value
          </small>

        </div>


        <div className="market-stat">

          <div className="market-stat-top">
            <span>SETTLEMENT</span>
            <span className="stat-symbol">⛓</span>
          </div>

          <strong className="text-stat">
            ON-CHAIN
          </strong>

          <small>
            CarbonChain smart contract
          </small>

        </div>

      </div>


      {/* =====================================================
          MARKET TABLE
      ====================================================== */}

      <div className="market-panel">

        <div className="market-panel-header">

          <div>
            <span className="section-kicker">
              LIVE ORDER FLOW
            </span>

            <h2>
              Available carbon assets
            </h2>

            <p>
              Fixed-price listings currently visible on the
              CarbonChain marketplace.
            </p>
          </div>

          <div className="listing-count">
            <span className="pulse-dot" />
            {activeListings.length} ACTIVE
          </div>

        </div>


        <div className="market-table-wrapper">

          <table className="market-table">

            <thead>

              <tr>
                <th>SELLER</th>
                <th>ASSET</th>
                <th>AVAILABLE</th>
                <th>PRICE / CREDIT</th>
                <th>LISTING VALUE</th>
                <th>STATUS</th>
                <th>TX</th>
              </tr>

            </thead>

            <tbody>

              {listings.map((listing) => {

                const remaining =
                  Number(listing.remainingQuantity || 0);

                const price =
                  Number(listing.pricePerCredit || 0);

                const value = remaining * price;

                const seller =
                  listing.sellerCompanyId?.companyName ||
                  "Unknown organization";

                const wallet =
                  listing.sellerCompanyId?.walletAddress ||
                  listing.sellerWallet ||
                  "";

                const initials = seller
                  .split(" ")
                  .map((word) => word[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase();

                const active =
                  listing.status === "ACTIVE" ||
                  listing.status === "OPEN";

                return (
                  <tr key={listing._id}>

                    {/* Seller */}

                    <td>

                      <div className="seller-cell">

                        <div className="seller-avatar">
                          {initials}
                        </div>

                        <div>

                          <strong>
                            {seller}
                          </strong>

                          <small>
                            {wallet
                              ? `${wallet.slice(
                                  0,
                                  6
                                )}...${wallet.slice(-4)}`
                              : "Wallet unavailable"}
                          </small>

                        </div>

                      </div>

                    </td>


                    {/* Asset */}

                    <td>

                      <div className="asset-cell">

                        <span className="asset-icon">
                          CC
                        </span>

                        <div>

                          <strong>
                            Carbon Credit
                          </strong>

                          <small>
                            1 CC = 1 tCO₂e
                          </small>

                        </div>

                      </div>

                    </td>


                    {/* Quantity */}

                    <td>

                      <div className="quantity-cell">

                        <strong>
                          {remaining.toLocaleString()}
                        </strong>

                        <span>
                          CC
                        </span>

                      </div>

                    </td>


                    {/* Price */}

                    <td>

                      <div className="price-cell">

                        <strong>
                          {price.toFixed(4)}
                        </strong>

                        <span>
                          ETH
                        </span>

                      </div>

                    </td>


                    {/* Value */}

                    <td>

                      <strong className="listing-value">
                        {value.toFixed(4)}
                      </strong>

                      <small className="eth-label">
                        ETH
                      </small>

                    </td>


                    {/* Status */}

                    <td>

                      <span
                        className={
                          active
                            ? "market-status active"
                            : "market-status closed"
                        }
                      >
                        <span className="status-dot" />

                        {active
                          ? "LIVE"
                          : listing.status}
                      </span>

                    </td>


                    {/* Transaction */}

                    <td>
                      <TxHash
                        value={listing.transactionHash}
                      />
                    </td>

                  </tr>
                );
              })}


              {!listings.length && (

                <tr>

                  <td
                    colSpan="7"
                    className="market-empty"
                  >

                    <div className="empty-market-icon">
                      ◇
                    </div>

                    <strong>
                      No active market listings
                    </strong>

                    <p>
                      When a verified organization lists
                      carbon credits for sale, the listing
                      will appear here.
                    </p>

                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>


      {/* =====================================================
          MARKET INFORMATION
      ====================================================== */}

      <div className="market-bottom-grid">

        <div className="market-info-card">

          <div className="info-card-icon">
            ⛓
          </div>

          <div>

            <strong>
              Blockchain settlement
            </strong>

            <p>
              Purchases are executed through the
              CarbonChain Solidity smart contract.
            </p>

          </div>

          <span className="info-live">
            ON-CHAIN
          </span>

        </div>


        <div className="market-info-card">

          <div className="info-card-icon">
            ◆
          </div>

          <div>

            <strong>
              Fixed-price trading
            </strong>

            <p>
              Sellers determine the price per carbon
              credit before listing their assets.
            </p>

          </div>

          <span className="info-live">
            FIXED
          </span>

        </div>


        <div className="market-info-card">

          <div className="info-card-icon">
            ✓
          </div>

          <div>

            <strong>
              Verified organizations
            </strong>

            <p>
              Only blockchain-verified companies can
              participate in carbon-credit trading.
            </p>

          </div>

          <span className="info-live">
            VERIFIED
          </span>

        </div>

      </div>

    </section>
  );
}

export function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    api
      .get("/transactions")
      .then(({ data }) => setTransactions(data.transactions))
      .catch(() => {});
  }, []);

  const totalCredits = transactions.reduce(
    (sum, tx) => sum + Number(tx.creditAmount || 0),
    0
  );

  const totalVolume = transactions.reduce(
    (sum, tx) => sum + Number(tx.totalPrice || 0),
    0
  );

  const uniqueParticipants = new Set();

  transactions.forEach((tx) => {
    if (tx.buyerWallet) uniqueParticipants.add(tx.buyerWallet);
    if (tx.sellerWallet) uniqueParticipants.add(tx.sellerWallet);
  });

  return (
    <section className="transactions-console">

      {/* =====================================================
          HERO
      ====================================================== */}

      <div className="transactions-hero">

        <div>

          <div className="admin-eyebrow">
            <span className="pulse-dot" />
            BLOCKCHAIN SETTLEMENT LEDGER
          </div>

          <h1>
            Transaction
            <span className="lime-text"> ledger.</span>
          </h1>

          <p>
            Immutable records of carbon-credit trades settled
            through the CarbonChain smart contract.
          </p>

        </div>

        <div className="ledger-status">

          <div className="ledger-status-top">
            <span>LEDGER STATUS</span>

            <span className="ledger-online">
              <span className="pulse-dot" />
              SYNCED
            </span>
          </div>

          <strong>ETHEREUM NETWORK</strong>

          <small>
            HARDHAT LOCAL · CHAIN 31337
          </small>

        </div>

      </div>


      {/* =====================================================
          SUMMARY CARDS
      ====================================================== */}

      <div className="transaction-stats">

        <div className="transaction-stat featured">

          <div className="transaction-stat-label">
            TOTAL SETTLEMENTS

            <span>01</span>
          </div>

          <strong>
            {transactions.length}
          </strong>

          <small>
            completed blockchain trades
          </small>

        </div>


        <div className="transaction-stat">

          <div className="transaction-stat-label">
            CREDITS TRADED

            <span>CC</span>
          </div>

          <strong>
            {totalCredits.toLocaleString()}
          </strong>

          <small>
            carbon credits transferred
          </small>

        </div>


        <div className="transaction-stat">

          <div className="transaction-stat-label">
            ETH VOLUME

            <span>Ξ</span>
          </div>

          <strong>
            {totalVolume.toFixed(3)}
          </strong>

          <small>
            total settlement value
          </small>

        </div>


        <div className="transaction-stat">

          <div className="transaction-stat-label">
            PARTICIPANTS

            <span>◎</span>
          </div>

          <strong>
            {uniqueParticipants.size}
          </strong>

          <small>
            blockchain wallets involved
          </small>

        </div>

      </div>


      {/* =====================================================
          LEDGER
      ====================================================== */}

      <div className="ledger-panel">

        <div className="ledger-header">

          <div>

            <span className="section-kicker">
              IMMUTABLE ACTIVITY
            </span>

            <h2>
              Completed settlements
            </h2>

            <p>
              Every completed trade represents a confirmed
              transfer of carbon-credit ownership.
            </p>

          </div>

          <div className="ledger-counter">

            <span className="pulse-dot" />

            {transactions.length} RECORD
            {transactions.length === 1 ? "" : "S"}

          </div>

        </div>


        <div className="ledger-table-wrapper">

          <table className="ledger-table">

            <thead>

              <tr>
                <th>TIME</th>
                <th>BUYER</th>
                <th>SELLER</th>
                <th>ASSETS</th>
                <th>SETTLEMENT</th>
                <th>BLOCKCHAIN TX</th>
              </tr>

            </thead>

            <tbody>

              {transactions.map((tx) => {

                const timestamp =
                  tx.timestamp || tx.createdAt;

                const buyer =
                  tx.buyerCompanyId?.companyName ||
                  shortAddress(tx.buyerWallet);

                const seller =
                  tx.sellerCompanyId?.companyName ||
                  shortAddress(tx.sellerWallet);

                const creditAmount =
                  Number(tx.creditAmount || 0);

                const totalPrice =
                  Number(tx.totalPrice || 0);

                return (
                  <tr key={tx._id}>

                    {/* Time */}

                    <td>

                      <div className="ledger-time">

                        <strong>
                          {new Date(timestamp).toLocaleTimeString(
                            [],
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </strong>

                        <small>
                          {new Date(timestamp).toLocaleDateString()}
                        </small>

                      </div>

                    </td>


                    {/* Buyer */}

                    <td>

                      <div className="participant-cell">

                        <div className="participant-icon buyer">
                          B
                        </div>

                        <div>

                          <strong>
                            {buyer}
                          </strong>

                          {tx.buyerWallet && (
                            <small>
                              {tx.buyerWallet.slice(0, 6)}
                              ...
                              {tx.buyerWallet.slice(-4)}
                            </small>
                          )}

                        </div>

                      </div>

                    </td>


                    {/* Seller */}

                    <td>

                      <div className="participant-cell">

                        <div className="participant-icon seller">
                          S
                        </div>

                        <div>

                          <strong>
                            {seller}
                          </strong>

                          {tx.sellerWallet && (
                            <small>
                              {tx.sellerWallet.slice(0, 6)}
                              ...
                              {tx.sellerWallet.slice(-4)}
                            </small>
                          )}

                        </div>

                      </div>

                    </td>


                    {/* Assets */}

                    <td>

                      <div className="ledger-asset">

                        <strong>
                          {creditAmount.toLocaleString()}
                        </strong>

                        <span>
                          CC
                        </span>

                      </div>

                      <small className="asset-equivalent">
                        {creditAmount.toLocaleString()} tCO₂e
                      </small>

                    </td>


                    {/* Settlement */}

                    <td>

                      <div className="ledger-value">

                        <strong>
                          {totalPrice.toFixed(4)}
                        </strong>

                        <span>
                          ETH
                        </span>

                      </div>

                      <span className="settled-badge">
                        <span className="status-dot" />
                        SETTLED
                      </span>

                    </td>


                    {/* Transaction */}

                    <td>

                      <div className="blockchain-tx">

                        <div className="tx-icon">
                          ⛓
                        </div>

                        <div>

                          <span className="tx-label">
                            TRANSACTION HASH
                          </span>

                          <TxHash
                            value={
                              tx.blockchainTransactionHash
                            }
                          />

                        </div>

                      </div>

                    </td>

                  </tr>
                );
              })}


              {/* =================================================
                  EMPTY STATE
              ================================================== */}

              {!transactions.length && (

                <tr>

                  <td
                    colSpan="6"
                    className="ledger-empty"
                  >

                    <div className="ledger-empty-icon">
                      ⛓
                    </div>

                    <strong>
                      No settlements recorded
                    </strong>

                    <p>
                      Completed carbon-credit purchases will
                      appear here after blockchain confirmation.
                    </p>

                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>


      {/* =====================================================
          BLOCKCHAIN FLOW
      ====================================================== */}

      <div className="settlement-flow">

        <div className="flow-header">

          <span className="section-kicker">
            SETTLEMENT PROTOCOL
          </span>

          <span className="flow-live">
            ● LIVE
          </span>

        </div>


        <div className="flow-track">

          <div className="flow-node">

            <div className="flow-icon">
              B
            </div>

            <strong>
              BUYER
            </strong>

            <small>
              Initiates purchase
            </small>

          </div>


          <div className="flow-connector">
            <span />
            <span />
            <span />
            <b>→</b>
          </div>


          <div className="flow-node">

            <div className="flow-icon contract">
              CC
            </div>

            <strong>
              SMART CONTRACT
            </strong>

            <small>
              Validates & settles
            </small>

          </div>


          <div className="flow-connector">
            <span />
            <span />
            <span />
            <b>→</b>
          </div>


          <div className="flow-node">

            <div className="flow-icon">
              S
            </div>

            <strong>
              SELLER
            </strong>

            <small>
              Receives settlement
            </small>

          </div>


          <div className="flow-connector">
            <span />
            <span />
            <span />
            <b>→</b>
          </div>


          <div className="flow-node">

            <div className="flow-icon verified">
              ✓
            </div>

            <strong>
              LEDGER
            </strong>

            <small>
              Transaction recorded
            </small>

          </div>

        </div>

      </div>


      {/* =====================================================
          BOTTOM INFORMATION
      ====================================================== */}

      <div className="ledger-info-grid">

        <div className="ledger-info">

          <div className="ledger-info-icon">
            ⛓
          </div>

          <div>

            <strong>
              ON-CHAIN RECORD
            </strong>

            <p>
              Transaction hashes are generated by the
              Ethereum-compatible blockchain.
            </p>

          </div>

        </div>


        <div className="ledger-info">

          <div className="ledger-info-icon">
            ◆
          </div>

          <div>

            <strong>
              CREDIT OWNERSHIP
            </strong>

            <p>
              Carbon-credit balances are maintained by
              the CarbonChain smart contract.
            </p>

          </div>

        </div>


        <div className="ledger-info">

          <div className="ledger-info-icon">
            ✓
          </div>

          <div>

            <strong>
              CONFIRMED SETTLEMENT
            </strong>

            <p>
              A transaction appears after successful
              blockchain confirmation.
            </p>

          </div>

        </div>

      </div>

    </section>
  );
}
