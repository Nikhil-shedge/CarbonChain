import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AboutPage, LandingPage } from "./pages/PublicPages";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
import {
  CompanyDashboard,
  EmissionsPage,
  MarketplacePage,
  ProfilePage,
  SellPage,
  TransactionsPage,
  WalletPage
} from "./pages/CompanyPages";
import {
  AdminCompaniesPage,
  AdminCreditsPage,
  AdminDashboard,
  AdminMarketplacePage,
  AdminTransactionsPage
} from "./pages/AdminPages";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<ProtectedRoute role="company"><CompanyDashboard /></ProtectedRoute>} />
        <Route path="/wallet" element={<ProtectedRoute role="company"><WalletPage /></ProtectedRoute>} />
        <Route path="/marketplace" element={<ProtectedRoute role="company"><MarketplacePage /></ProtectedRoute>} />
        <Route path="/sell" element={<ProtectedRoute role="company"><SellPage /></ProtectedRoute>} />
        <Route path="/transactions" element={<ProtectedRoute role="company"><TransactionsPage /></ProtectedRoute>} />
        <Route path="/emissions" element={<ProtectedRoute role="company"><EmissionsPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute role="company"><ProfilePage /></ProtectedRoute>} />

        <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/companies" element={<ProtectedRoute role="admin"><AdminCompaniesPage /></ProtectedRoute>} />
        <Route path="/admin/credits" element={<ProtectedRoute role="admin"><AdminCreditsPage /></ProtectedRoute>} />
        <Route path="/admin/marketplace" element={<ProtectedRoute role="admin"><AdminMarketplacePage /></ProtectedRoute>} />
        <Route path="/admin/transactions" element={<ProtectedRoute role="admin"><AdminTransactionsPage /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
