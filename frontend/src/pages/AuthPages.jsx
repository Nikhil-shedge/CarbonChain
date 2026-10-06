
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export function LoginPage() {
  const [loginType, setLoginType] = useState("company");

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [otp, setOtp] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [otpStep, setOtpStep] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    loginAdmin,
    sendCompanyOtp,
    verifyAdminOtp,
    verifyCompanyOtp
  } = useAuth();

  const toast = useToast();
  const navigate = useNavigate();

  function changeLoginType(type) {
    setLoginType(type);
    setOtpStep(false);
    setOtp("");
    setChallengeId("");
    setOtpEmail("");
  }

async function submitLogin(event) {
  event.preventDefault();
  setLoading(true);

  try {
    if (loginType === "company") {
      const data = await sendCompanyOtp(form.email);

      setChallengeId(data.challengeId);
      setOtpEmail(data.email);
      setOtpStep(true);

      toast.show(
        `Verification code sent to ${data.email}.`
      );
    } else {
      const data = await loginAdmin(form);

      if (!data.requiresOtp) {
        throw new Error(
          "Unexpected response from the authentication server."
        );
      }

      setChallengeId(data.challengeId);
      setOtpEmail(data.email);
      setOtpStep(true);

      toast.show(
        `Verification code sent to ${data.email}.`
      );
    }
  } catch (error) {
    toast.show(apiMessage(error), "danger");
  } finally {
    setLoading(false);
  }
}

  async function submitOtp(event) {
    event.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      toast.show(
        "Please enter the 6-digit verification code.",
        "danger"
      );
      return;
    }

    setLoading(true);

    try {
      const user =
        loginType === "admin"
          ? await verifyAdminOtp({
              challengeId,
              otp
            })
          : await verifyCompanyOtp({
              challengeId,
              otp
            });

      navigate(
        user.role === "admin"
          ? "/admin/dashboard"
          : "/dashboard"
      );
    } catch (error) {
      toast.show(apiMessage(error), "danger");
    } finally {
      setLoading(false);
    }
  }

  function backToLogin() {
    setOtpStep(false);
    setOtp("");
    setChallengeId("");
    setOtpEmail("");
  }

  return (
    <main className="auth-page">
      {!otpStep ? (
        <form className="auth-card" onSubmit={submitLogin}>
          <h1>Login</h1>

          <div className="mb-3">
            <label className="form-label">
              Login as
            </label>

            <div className="d-flex gap-3">
              <label className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="loginType"
                  value="company"
                  checked={loginType === "company"}
                  onChange={() =>
                    changeLoginType("company")
                  }
                />
                <span className="form-check-label">
                  Company
                </span>
              </label>

              <label className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="loginType"
                  value="admin"
                  checked={loginType === "admin"}
                  onChange={() =>
                    changeLoginType("admin")
                  }
                />
                <span className="form-check-label">
                  Admin
                </span>
              </label>
            </div>
          </div>

          <input
            className="form-control mb-3"
            placeholder="Email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) =>
              setForm({
                ...form,
                email: e.target.value
              })
            }
            required
          />

          {loginType === "admin" && (
            <input
              className="form-control mb-3"
              placeholder="Password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) =>
                setForm({
                  ...form,
                  password: e.target.value
                })
              }
              required
            />
          )}

          <button
            className="btn btn-success w-100"
            disabled={loading}
          >
            {loading
              ? "Sending..."
              : loginType === "admin"
                ? "Continue"
                : "Send OTP"}
          </button>

          <p className="small mt-3 mb-0">
            New company?{" "}
            <Link to="/register">
              Register here
            </Link>
          </p>
        </form>
      ) : (
        <form className="auth-card" onSubmit={submitOtp}>
          <h1>Verify OTP</h1>

          <p className="small text-muted">
            We sent a 6-digit verification code to:
          </p>

          <p className="fw-semibold">
            {otpEmail}
          </p>

          <input
            className="form-control mb-3 text-center"
            placeholder="Enter 6-digit OTP"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(e) =>
              setOtp(
                e.target.value
                  .replace(/\D/g, "")
                  .slice(0, 6)
              )
            }
            required
          />

          <button
            className="btn btn-success w-100"
            disabled={loading || otp.length !== 6}
          >
            {loading
              ? "Verifying..."
              : "Verify OTP"}
          </button>

          <button
            type="button"
            className="btn btn-outline-secondary w-100 mt-2"
            onClick={backToLogin}
            disabled={loading}
          >
            Back to Login
          </button>

          <p className="small text-muted mt-3 mb-0">
            The verification code expires after 5 minutes.
          </p>
        </form>
      )}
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

      toast.show(
        "Registration submitted. Admin verification is required before trading."
      );

      navigate("/dashboard");
    } catch (error) {
      toast.show(apiMessage(error), "danger");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <form
        className="auth-card wide"
        onSubmit={submit}
      >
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
            <div
              className="col-md-6"
              key={key}
            >
              <input
                className="form-control"
                placeholder={label}
                type={
                  key === "password"
                    ? "password"
                    : "text"
                }
                value={form[key]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    [key]: e.target.value
                  })
                }
                required
              />
            </div>
          ))}
        </div>

        <button
          className="btn btn-success w-100 mt-3"
          disabled={loading}
        >
          {loading
            ? "Creating account..."
            : "Create account"}
        </button>
      </form>
    </main>
  );
}