
import { useState } from "react";
import "./App.css";
import Dashboard from "./Dashboard";

const API_URL = "http://localhost:5000/api/auth";

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(
    Boolean(localStorage.getItem("releaseShieldToken"))
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const endpoint = isLogin ? "login" : "register";

      const response = await fetch(`${API_URL}/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(
          isLogin
            ? { email, password }
            : { name, email, password }
        )
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed.");
      }

      if (isLogin) {
        if (!data.token) {
          throw new Error("Login response did not contain a token.");
        }

        localStorage.setItem("releaseShieldToken", data.token);
        setLoggedIn(true);
      } else {
        setMessage("Registration successful! Please sign in.");
        setIsLogin(true);
        setName("");
        setPassword("");
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("releaseShieldToken");
    setLoggedIn(false);
    setEmail("");
    setPassword("");
    setMessage("");
    setError("");
  };

  if (loggedIn) {
    return (
      <div>
        <button
          onClick={handleLogout}
          style={{
            position: "absolute",
            top: "20px",
            right: "25px",
            zIndex: 10,
            padding: "10px 20px",
            background: "#173c70",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer"
          }}
        >
          Logout
        </button>

        <Dashboard />
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-left">
        <div className="brand">
          <span className="brand-icon">R</span>
          <h2>ReleaseShield</h2>
        </div>

        <div className="welcome-content">
          <h1>
            Secure your releases.
            <br />
            Ship with confidence.
          </h1>

          <p>
            Intelligent software release risk and security management platform.
          </p>

          <div className="feature">
            <span>✓</span> Real-time release risk assessment
          </div>

          <div className="feature">
            <span>✓</span> Security and bug tracking
          </div>

          <div className="feature">
            <span>✓</span> Smarter deployment decisions
          </div>
        </div>

        <p className="copyright">
          © 2026 ReleaseShield. All rights reserved.
        </p>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <h2>
            {isLogin ? "Welcome back" : "Create your account"}
          </h2>

          <p className="subtitle">
            {isLogin
              ? "Sign in to access your dashboard"
              : "Register to get started with ReleaseShield"}
          </p>

          {message && (
            <p style={{ color: "green", marginBottom: "15px" }}>
              {message}
            </p>
          )}

          {error && (
            <p style={{ color: "red", marginBottom: "15px" }}>
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength="8"
                required
              />
            </div>

            <button
              type="submit"
              className="auth-button"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isLogin
                  ? "Sign In"
                  : "Create Account"}
            </button>
          </form>

          <p className="switch-text">
            {isLogin
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setMessage("");
                setError("");
              }}
              className="switch-button"
            >
              {isLogin ? " Register" : " Sign In"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;

