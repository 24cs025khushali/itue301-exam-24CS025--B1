import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

/**
 * Protects routes that require login (token) and optionally a specific role.
 */
function ProtectedRoute({ requiredRole, children }) {
  const { token, role } = useContext(AuthContext);

  // Redirect to login page if user is not logged in
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Redirect to /my-parcels if user does not have the required role
  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-parcels" replace />;
  }

  return children ? children : <Outlet />;
}

export default ProtectedRoute;
