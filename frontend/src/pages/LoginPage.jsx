import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

/**
 * Login page with form validation, role selection,
 * and one-click demo login for testing Customer and Agent roles.
 */
function LoginPage() {
  const { customer, role: activeRole, token, login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState("customer");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password || password.length < 4) {
      setError("Password must be at least 4 characters long.");
      return;
    }

    const displayName = trimmedEmail.split("@")[0];
    const mockCustomer = {
      name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
      email: trimmedEmail,
    };
    const mockToken = `mock-jwt-${selectedRole}-token`;

    login(mockCustomer, mockToken, selectedRole);
    navigate("/book");
  }

  function handleDemoLogin(demoRole) {
    setError("");

    const mockUsers = {
      customer: {
        name: "Aarav Sharma",
        email: "aarav.customer@swiftparcel.test",
      },
      agent: {
        name: "Priya Nair",
        email: "priya.agent@swiftparcel.test",
      },
    };

    const mockToken = `mock-demo-${demoRole}-token`;
    login(mockUsers[demoRole], mockToken, demoRole);
    navigate("/book");
  }

  return (
    <section className="login-wrapper">
      {/* Left Hero Panel */}
      <div className="hero-panel">
        <span className="hero-tag">Courier Booking &amp; Tracking System</span>
        <h1>Fast, Reliable Logistics Across Every Hub</h1>
        <p>
          Book domestic parcels, calculate instant shipping estimates, and track
          every delivery stage from dispatch to doorstep with SwiftParcel.
        </p>

        <div className="hero-stats">
          <div>
            <div className="hero-stat-value">6+</div>
            <div className="hero-stat-label">City Hubs</div>
          </div>
          <div>
            <div className="hero-stat-value">1.5x</div>
            <div className="hero-stat-label">Express Speed</div>
          </div>
          <div>
            <div className="hero-stat-value">24/7</div>
            <div className="hero-stat-label">Live Tracking</div>
          </div>
        </div>
      </div>

      {/* Right Login Card */}
      <div className="card">
        <div className="page-header" style={{ marginBottom: "1.1rem" }}>
          <h1>Sign In to SwiftParcel</h1>
          <p>Enter your details or use demo login to explore Task 1.</p>
        </div>

        {token && (
          <div className="alert alert-success">
            Logged in as <strong>{customer?.name}</strong> ({activeRole}). You
            can switch accounts below.
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              className="form-control"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="form-control"
              placeholder="Enter at least 4 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="role-select" className="form-label">
              Login As
            </label>
            <select
              id="role-select"
              className="form-control"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="customer">Customer</option>
              <option value="agent">Agent</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            Login
          </button>
        </form>

        <div className="demo-box">
          <p className="demo-box-title">Quick Demo Login</p>
          <div className="demo-actions">
            <button
              type="button"
              className="btn btn-navy"
              onClick={() => handleDemoLogin("customer")}
            >
              Demo Customer
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => handleDemoLogin("agent")}
            >
              Demo Agent
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LoginPage;
