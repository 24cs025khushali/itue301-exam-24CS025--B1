import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ParcelCard from "../components/ParcelCard";
import { AuthContext } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

const STATUS_OPTIONS = [
  "All",
  "booked",
  "in-transit",
  "out-for-delivery",
  "delivered",
  "cancelled",
];

/**
 * Fetches and displays the logged-in customer's parcels from the backend API,
 * supports client-side status filtering, and handles parcel cancellation.
 */
function MyParcelsPage() {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [cancelFeedback, setCancelFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    async function fetchMyParcels() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // Clear state, logout, and redirect on unauthorized response
        if (response.status === 401) {
          setParcels([]);
          logout();
          navigate("/", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load your parcels. Please try again.");
        }

        const data = await response.json();
        const parcelList = Array.isArray(data)
          ? data
          : data.parcels || data.data || [];
        setParcels(parcelList);
      } catch {
        setParcels([]);
        setError("Unable to load your parcels. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchMyParcels();
  }, [token, logout, navigate]);

  // Cancel a parcel via PATCH without re-fetching the entire parcel list
  async function handleCancelParcel(trackingId) {
    setCancelFeedback({ type: "", message: "" });

    const targetParcel = parcels.find(
      (parcel) => parcel.trackingId === trackingId
    );

    if (!targetParcel || !targetParcel._id) {
      setCancelFeedback({
        type: "error",
        message: "Unable to identify the selected parcel.",
      });
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/v1/parcels/${targetParcel._id}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        setParcels([]);
        logout();
        navigate("/", { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to cancel parcel. Please try again."
        );
      }

      const updatedParcel = data.parcel || data.data || data;

      setParcels((prevParcels) =>
        prevParcels.map((parcel) =>
          parcel._id === targetParcel._id
            ? {
                ...parcel,
                ...updatedParcel,
                status: updatedParcel.status || "cancelled",
              }
            : parcel
        )
      );

      setCancelFeedback({
        type: "success",
        message: `Parcel ${trackingId} has been cancelled.`,
      });
    } catch (err) {
      setCancelFeedback({
        type: "error",
        message: err.message || "Failed to cancel parcel. Please try again.",
      });
    }
  }

  // Derive filtered parcels directly from existing state without extra API calls
  const filteredParcels =
    selectedStatus === "All"
      ? parcels
      : parcels.filter((parcel) => parcel.status === selectedStatus);

  return (
    <section>
      <div className="page-header">
        <h1>My Parcels</h1>
        <p>
          Track your booked shipments, filter by status, or cancel parcels that
          are still in <strong>booked</strong> state.
        </p>
      </div>

      <div className="filter-bar">
        <div className="filter-controls">
          <label htmlFor="status-filter" className="form-label" style={{ marginBottom: 0 }}>
            Filter by Status:
          </label>
          <select
            id="status-filter"
            className="form-control filter-select"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            {STATUS_OPTIONS.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
        </div>

        {!loading && !error && (
          <span style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
            Showing {filteredParcels.length} of {parcels.length} parcel(s)
          </span>
        )}
      </div>

      {cancelFeedback.message && (
        <div
          className={`alert ${
            cancelFeedback.type === "error" ? "alert-error" : "alert-success"
          }`}
        >
          {cancelFeedback.message}
        </div>
      )}

      {loading && (
        <div className="loading-box" role="status">
          Loading your parcels...
        </div>
      )}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="empty-state">
          No parcels found for the selected filter.
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancelParcel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyParcelsPage;
