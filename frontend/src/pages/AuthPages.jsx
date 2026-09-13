import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      const user = await login(form);
      navigate(user.role === "admin" ? "/admin/dashboard" : "/dashboard");
    } catch (error) {
      toast.show(apiMessage(error), "danger");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h1>Login</h1>
        <input className="form-control" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="form-control" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button className="btn btn-success w-100" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
        <p className="small mb-0">New company? <Link to="/register">Register here</Link></p>
      </form>
    </main>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({
    companyName: "",
    email: "",
    password: "",
    industry: "",
    contactEmail: "",
    contactPhone: "",
    address: "",
    walletAddress: ""
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.show("Registration submitted. Admin verification is required before trading.");
      navigate("/dashboard");
    } catch (error) {
      toast.show(apiMessage(error), "danger");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card wide" onSubmit={submit}>
        <h1>Register Company</h1>
        <div className="row g-3">
          {[
            ["companyName", "Company name"],
            ["email", "Login email"],
            ["password", "Password"],
            ["industry", "Industry"],
            ["contactEmail", "Contact email"],
            ["contactPhone", "Contact phone"],
            ["walletAddress", "Ethereum wallet address"],
            ["address", "Company address"]
          ].map(([key, label]) => (
            <div className="col-md-6" key={key}>
              <input
                className="form-control"
                placeholder={label}
                type={key === "password" ? "password" : "text"}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </div>
          ))}
        </div>
        <button className="btn btn-success w-100 mt-3" disabled={loading}>{loading ? "Creating account..." : "Create account"}</button>
      </form>
    </main>
  );
}
