import { useState } from "react";
import { AUTH_LOGIN_URL, AUTH_REGISTER_URL } from "./script";
import {
  BlurLink,
  useBlurTransition,
} from "./BlurPageTransition";

const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,72}$/;

function CloseCrossButton({ onClick }) {
  return (
    <button
      type="button"
      className="login-close-btn"
      aria-label="Close login page"
      onClick={onClick}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    </button>
  );
}

function PasswordEyeIcon({ visible }) {
  if (visible) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20C7 20 2.73 16.89 1 12c.73-2.06 2.02-3.85 3.68-5.17" />
        <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c5 0 9.27 3.11 11 8a11.05 11.05 0 0 1-2.16 3.19" />
        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function Login({
  user,
  authNotice = "",
  onClearNotice,
  onAuthSuccess,
  onLogout,
}) {
  const { navigateWithBlur } = useBlurTransition();

  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState("Please wait...");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleCloseToHome = () => {
    if (onClearNotice) onClearNotice();
    navigateWithBlur("/");
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setSuccessMsg("");
    setPassword("");
    setShowPassword(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError("");
    setSuccessMsg("");

    if (!STRONG_PASSWORD_REGEX.test(password)) {
      setError(
        "Password must be at least 8 characters and include uppercase (A-Z), lowercase (a-z), number (0-9), and a symbol (@, #, $). Example: Cafe@2026"
      );
      return;
    }

    setLoading(true);
    setLoadingLabel("Creating Account...");

    const slowTimer = setTimeout(() => {
      setLoadingLabel("It will take some time...");
    }, 3000);

    try {
      const response = await fetch(AUTH_REGISTER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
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
      setShowPassword(false);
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
      setLoadingLabel("It will take some time...");
    }, 3000);

    try {
      const response = await fetch(AUTH_LOGIN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Invalid email/username or password.");
        return;
      }

      await onAuthSuccess(data.user, data.token);
      setIdentifier("");
      setPassword("");
      setShowPassword(false);
      navigateWithBlur("/");
    } catch (err) {
      console.error("Login failed:", err);
      setError("Could not connect to the server. Please try again.");
    } finally {
      clearTimeout(slowTimer);
      setLoading(false);
    }
  };

  if (user) {
    return (
      <section className="section login-section">
        <div className="container">
          <div className="login-wrapper">
            <div className="login-card reveal">
              <CloseCrossButton onClick={handleCloseToHome} />
              <div className="login-brand-badge">Food Plaza</div>
              <h1 className="auth-heading">Welcome, {user.username}!</h1>
              <p className="auth-subtext">
                You are signed in as <strong>{user.email}</strong>.
              </p>

              <div className="auth-logged-actions">
                <BlurLink
                  to="/orders"
                  className="btn-primary"
                  style={{ textDecoration: "none" }}
                >
                  View Order History
                </BlurLink>
                <BlurLink
                  to="/"
                  className="btn-secondary-full"
                  style={{ textDecoration: "none" }}
                >
                  Browse Menu
                </BlurLink>
                <button
                  type="button"
                  className="btn-logout-full"
                  onClick={onLogout}
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section login-section">
      <div className="container">
        <div className="login-wrapper">
          <div className="login-card reveal">
            <CloseCrossButton onClick={handleCloseToHome} />
            <div className="login-brand-badge">Food Plaza</div>

            <div
              className="auth-tabs"
              role="tablist"
              aria-label="Account options"
            >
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

            <h1 className="auth-heading">
              {mode === "login" ? "Welcome Back" : "Create an Account"}
            </h1>
            <p className="auth-subtext">
              {mode === "login"
                ? "Sign in with your registered email or username."
                : "Fill in your details to register."}
            </p>

            {authNotice && !error && !successMsg && (
              <div className="auth-alert auth-alert--info" role="status">
                {authNotice}
              </div>
            )}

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
                  <label htmlFor="loginEmail">Email ID or Username</label>
                  <input
                    id="loginEmail"
                    type="text"
                    required
                    placeholder="Enter your email or username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="loginPassword">Password</label>
                  <div className="password-input-wrap">
                    <input
                      id="loginPassword"
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      <PasswordEyeIcon visible={showPassword} />
                    </button>
                  </div>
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
                  <div className="password-input-wrap">
                    <input
                      id="regPassword"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={8}
                      maxLength={72}
                      placeholder="Example: Cafe@2026"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      <PasswordEyeIcon visible={showPassword} />
                    </button>
                  </div>
                  <small className="password-hint">
                    Use 8+ characters with uppercase, lowercase, number &amp; symbol (@, #, $). Example: <strong>Cafe@2026</strong>
                  </small>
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
      </div>
    </section>
  );
}