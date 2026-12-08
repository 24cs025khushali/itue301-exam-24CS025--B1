import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

/**
 * Lazy-loaded AgentPanel page for delivery agents.
 * Restricted to users with role === "agent" via ProtectedRoute.
 */
function AgentPanel() {
  const { customer, role } = useContext(AuthContext);

  return (
    <section>
      <div className="page-header">
        <h1>Agent Panel</h1>
        <p>
          Welcome, <strong>{customer?.name || "Agent"}</strong> (Role: {role}).
        </p>
      </div>

      <div className="card">
        <h2 style={{ color: "var(--navy)", marginBottom: "0.5rem" }}>
          Parcel Status Updates (Placeholder)
        </h2>
        <p style={{ color: "var(--text-muted)" }}>
          This section is reserved for agent parcel status update controls (such
          as marking shipments in-transit, out-for-delivery, or delivered).
        </p>

        <div className="agent-grid">
          <div className="agent-stat-card">
            <h3>Assigned Hub</h3>
            <p>Mumbai Central</p>
          </div>
          <div className="agent-stat-card">
            <h3>Active Role</h3>
            <p style={{ textTransform: "capitalize" }}>{role}</p>
          </div>
          <div className="agent-stat-card">
            <h3>Module Status</h3>
            <p>Lazy-Loaded</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AgentPanel;
