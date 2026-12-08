import { useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

/**
 * Reusable top navigation bar for SwiftParcel.
 * Uses React Router <Link> for all internal routes.
 */
function NavBar() {
  const { customer, token, role, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  // Helper to apply active styling to the current route link
  function getLinkClass(path) {
    return location.pathname === path ? "nav-link active" : "nav-link";
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand-link">
          <span className="brand-badge">SP</span>
          <span>
            Swift<span className="brand-accent">Parcel</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <Link to="/" className={getLinkClass("/")}>
            Home / Login
          </Link>
          <Link to="/book" className={getLinkClass("/book")}>
            Book Parcel
          </Link>
          <Link to="/my-parcels" className={getLinkClass("/my-parcels")}>
            My Parcels
          </Link>

          {/* Show Agent Panel link only when logged in as an agent */}
          {role === "agent" && (
            <Link to="/agent" className={getLinkClass("/agent")}>
              Agent Panel
            </Link>
          )}
        </nav>

        {/* Show user role and Logout button only when logged in */}
        {token && (
          <div className="nav-user-group">
            <span className="role-pill">
              {customer?.name ? `${customer.name} (${role})` : role}
            </span>
            <button type="button" className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default NavBar;
