import React, { Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import BookParcelPage from "./pages/BookParcelPage";
import MyParcelsPage from "./pages/MyParcelsPage";

// Lazy-load AgentPanel so its JavaScript chunk is fetched only when /agent is visited
const AgentPanel = React.lazy(() => import("./pages/AgentPanel"));

/**
 * Main application layout and React Router configuration.
 */
function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <NavBar />

        <main className="main-content">
          <Routes>
            <Route path="/" element={<LoginPage />} />

            <Route
              path="/book"
              element={
                <ProtectedRoute>
                  <BookParcelPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/my-parcels"
              element={
                <ProtectedRoute>
                  <MyParcelsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/agent"
              element={
                <ProtectedRoute requiredRole="agent">
                  <Suspense fallback={<div>Loading agent tools…</div>}>
                    <AgentPanel />
                  </Suspense>
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>

        <footer className="footer">
          SwiftParcel &ndash; Courier Booking &amp; Tracking System
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
