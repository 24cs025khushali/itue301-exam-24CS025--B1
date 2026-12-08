import { createContext, useState } from "react";

// Create the Authentication Context
export const AuthContext = createContext(null);

/**
 * AuthProvider wraps the app and provides login/logout state
 * using React useState (mock data for Task 1).
 */
export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  // Store user details, token, and role on login
  function login(customerData, authToken, userRole) {
    setCustomer(customerData);
    setToken(authToken);
    setRole(userRole);
  }

  // Clear all auth state on logout
  function logout() {
    setCustomer(null);
    setToken(null);
    setRole(null);
  }

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
