import { useEffect, useState } from "react";
import { AUTH_LOGIN_URL, AUTH_REGISTER_URL } from "./script";

export default function AuthModal({ open, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState("login"); // "login" | "register"

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState("Please wait...");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (!open) {
      setError("");
      setSuccessMsg("");
      setPassword("");
    }
  }, [open]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setSuccessMsg("");
    setPassword("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError("");
    setSuccessMsg("");
    setLoading(true);
    setLoadingLabel("Creating Account...");

    const slowTimer = setTimeout(() => {
      setLoadingLabel("Server is waking up...");
    }, 3000);

    try {
      const response = await fetch(AUTH_REGISTER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not create account.");
        return;
      }

      const registeredEmail = email.trim();
      setUsername("");
      setEmail("");
      setPassword("");
      setIdentifier(registeredEmail);
      setMode("login");
      setSuccessMsg(
        data.message || "Account created successfully! Now log in below."
      );
    } catch (err) {
      console.error("Registration failed:", err);
      setError("Could not connect to the server. Please try again.");
    } finally {
      clearTimeout(slowTimer);
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError("");
    setSuccessMsg("");
    setLoading(true);
    setLoadingLabel("Logging In...");

    const slowTimer = setTimeout(() => {
      setLoadingLabel("Server is waking up...");
    }, 3000);

    try {
      const response = await fetch(AUTH_LOGIN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Invalid login credentials.");
        return;
      }

      onAuthSuccess(data.user);
      setIdentifier("");
      setPassword("");
      onClose();
    } catch (err) {
      console.error("Login failed:", err);
      setError("Could not connect to the server. Please try again.");
    } finally {
      clearTimeout(slowTimer);
      setLoading(false);
    }
  };

  return (
    <div
      className={`modal-backdrop${open ? " open" : ""}`}
      id="authModal"
      aria-hidden={!open}
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div
        className="modal-card auth-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="authModalTitle"
      >
        <button
          type="button"
          className="auth-close-btn"
          aria-label="Close login modal"
          disabled={loading}
          onClick={onClose}
        >
          &times;
        </button>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className={`auth-tab${mode === "login" ? " active" : ""}`}
            onClick={() => switchMode("login")}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            className={`auth-tab${mode === "register" ? " active" : ""}`}
            onClick={() => switchMode("register")}
          >
            Create an Account
          </button>
        </div>

        <h3 id="authModalTitle" className="auth-heading">
          {mode === "login" ? "Welcome Back" : "Create an Account"}
        </h3>
        <p className="auth-subtext">
          {mode === "login"
            ? "Sign in with your registered email or username."
            : "Register with your username, email ID, and password."}
        </p>

        {error && (
          <div className="auth-alert auth-alert--error" role="alert">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="auth-alert auth-alert--success" role="status">
            {successMsg}
          </div>
        )}

        {mode === "login" ? (
          <form className="auth-form" onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="loginIdentifier">Email ID or Username</label>
              <input
                id="loginIdentifier"
                type="text"
                required
                placeholder="Enter your email or username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="loginPassword">Password</label>
              <input
                id="loginPassword"
                type="password"
                required
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className={`btn-primary${loading ? " is-loading" : ""}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="btn-spinner" aria-hidden="true"></span>
                  <span className="btn-label">{loadingLabel}</span>
                </>
              ) : (
                "Login"
              )}
            </button>

            <p className="auth-switch-hint">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                className="auth-switch-link"
                onClick={() => switchMode("register")}
              >
                Create an Account
              </button>
            </p>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleRegister}>
            <div className="form-group">
              <label htmlFor="regUsername">Username</label>
              <input
                id="regUsername"
                type="text"
                required
                minLength={3}
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="regEmail">Email ID</label>
              <input
                id="regEmail"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="regPassword">Password</label>
              <input
                id="regPassword"
                type="password"
                required
                minLength={6}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className={`btn-primary${loading ? " is-loading" : ""}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="btn-spinner" aria-hidden="true"></span>
                  <span className="btn-label">{loadingLabel}</span>
                </>
              ) : (
                "Create Account"
              )}
            </button>

            <p className="auth-switch-hint">
              Already have an account?{" "}
              <button
                type="button"
                className="auth-switch-link"
                onClick={() => switchMode("login")}
              >
                Login
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}