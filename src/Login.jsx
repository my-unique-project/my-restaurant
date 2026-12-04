import { useState } from "react";
import { Link } from "react-router-dom";

export default function Login() {
  const [mode, setMode] = useState("login"); // UI toggle only: "login" | "register"

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <section className="section login-section">
      <div className="container">
        <div className="login-wrapper">
          <div className="login-card reveal">
            <div className="login-brand-badge">Cafe of Koushik</div>

            <div className="auth-tabs" role="tablist" aria-label="Account options">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                className={`auth-tab${mode === "login" ? " active" : ""}`}
                onClick={() => setMode("login")}
              >
                Login
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                className={`auth-tab${mode === "register" ? " active" : ""}`}
                onClick={() => setMode("register")}
              >
                Create an Account
              </button>
            </div>

            <h1 className="auth-heading">
              {mode === "login" ? "Welcome Back" : "Create an Account"}
            </h1>
            <p className="auth-subtext">
              {mode === "login"
                ? "Sign in to continue to Cafe of Koushik."
                : "Fill in your details to get started."}
            </p>

            {mode === "login" ? (
              <form className="auth-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="loginEmail">Email ID or Username</label>
                  <input
                    id="loginEmail"
                    type="text"
                    placeholder="Enter your email or username"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="loginPassword">Password</label>
                  <input
                    id="loginPassword"
                    type="password"
                    placeholder="Enter your password"
                  />
                </div>

                <button type="submit" className="btn-primary">
                  Login
                </button>

                <p className="auth-switch-hint">
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    className="auth-switch-link"
                    onClick={() => setMode("register")}
                  >
                    Create an Account
                  </button>
                </p>
              </form>
            ) : (
              <form className="auth-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="regUsername">Username</label>
                  <input
                    id="regUsername"
                    type="text"
                    placeholder="Choose a username"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="regEmail">Email ID</label>
                  <input
                    id="regEmail"
                    type="email"
                    placeholder="you@example.com"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="regPassword">Password</label>
                  <input
                    id="regPassword"
                    type="password"
                    placeholder="Create a password"
                  />
                </div>

                <button type="submit" className="btn-primary">
                  Create Account
                </button>

                <p className="auth-switch-hint">
                  Already have an account?{" "}
                  <button
                    type="button"
                    className="auth-switch-link"
                    onClick={() => setMode("login")}
                  >
                    Login
                  </button>
                </p>
              </form>
            )}

            <div className="login-footer-link">
              <Link to="/" className="login-back-link">
                &larr; Back to Menu
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}