import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

/**
 * Basic placeholder AgentPanel page for Task 1.
 * Restricted to users with role === "agent" via ProtectedRoute.
 */
function AgentPanel() {
  const { customer, role } = useContext(AuthContext);

  return (
    <section>
      <div className="page-header">
        <h1>Agent Operations Panel</h1>
        <p>
          Welcome, <strong>{customer?.name || "Agent"}</strong> (Role: {role}
          ).
        </p>
      </div>

      <div className="card">
        <h2 style={{ color: "var(--navy)", marginBottom: "0.5rem" }}>
          Hub Dispatch Console (Placeholder)
        </h2>
        <p style={{ color: "var(--text-muted)" }}>
          This protected route is accessible only to delivery agents. Full agent
          shipment management and status update workflows will be implemented in
          a later task.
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
            <p>Task 1 Ready</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AgentPanel;
