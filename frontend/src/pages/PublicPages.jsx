import { Link } from "react-router-dom";

export function LandingPage() {
  return (
    <main className="public-page">
      <section className="hero-band">
        <div className="container hero-content">
          <p className="eyebrow">Ethereum + Solidity academic prototype</p>
          <h1>CarbonChain</h1>
          <p className="lead">
            Blockchain-based carbon credit trading and management using a local Ethereum network, smart-contract
            balances, verified companies, and transparent settlement events.
          </p>
          <div className="d-flex flex-wrap gap-2">
            <Link className="btn btn-success" to="/register">
              Register Company
            </Link>
            <Link className="btn btn-outline-light" to="/login">
              Login
            </Link>
          </div>
        </div>
      </section>
      <section className="container py-4">
        <div className="notice">
          1 Carbon Credit = 1 metric ton of CO2 equivalent (tCO2e). This is an academic prototype and not an official
          carbon registry, exchange, or regulatory market.
        </div>
      </section>
    </main>
  );
}

export function AboutPage() {
  return (
    <main className="container py-5">
      <h1>About CarbonChain</h1>
      <p>
        CarbonChain uses MongoDB for identity, profiles, verification state, emissions, and audit metadata. Ethereum is
        the authoritative layer for credit ownership, listings, and trade settlement.
      </p>
      <p>
        The project demonstrates transparent ownership, tamper-resistant transfers, and smart-contract-enforced trading
        rules without claiming to issue legally valid carbon offsets.
      </p>
    </main>
  );
}
