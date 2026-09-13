import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Leaf, LogOut, Wallet } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useWallet } from "../context/WalletContext";
import { shortAddress } from "../utils/format";

export function AppLayout() {
  const { user, logout } = useAuth();
  const { address, connect } = useWallet();
  const navigate = useNavigate();

  const companyLinks = [
    ["/dashboard", "Dashboard"],
    ["/wallet", "Wallet"],
    ["/marketplace", "Marketplace"],
    ["/sell", "Sell"],
    ["/transactions", "Transactions"],
    ["/emissions", "Emissions"],
    ["/profile", "Profile"]
  ];
  const adminLinks = [
    ["/admin/dashboard", "Dashboard"],
    ["/admin/companies", "Companies"],
    ["/admin/credits", "Credits"],
    ["/admin/marketplace", "Marketplace"],
    ["/admin/transactions", "Transactions"]
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to={user?.role === "admin" ? "/admin/dashboard" : "/dashboard"}>
          <Leaf size={24} />
          <span>CarbonChain</span>
        </Link>
        <nav>
          {(user?.role === "admin" ? adminLinks : companyLinks).map(([to, label]) => (
            <NavLink key={to} to={to}>
              {label}
            </NavLink>
          ))}
        </nav>
        <button className="btn btn-outline-light btn-sm mt-auto" onClick={connect}>
          <Wallet size={16} /> {shortAddress(address)}
        </button>
        <button
          className="btn btn-link text-light text-start px-0"
          onClick={() => {
            logout();
            navigate("/");
          }}
        >
          <LogOut size={16} /> Logout
        </button>
      </aside>
      <main className="main-panel">
        <Outlet />
      </main>
    </div>
  );
}
