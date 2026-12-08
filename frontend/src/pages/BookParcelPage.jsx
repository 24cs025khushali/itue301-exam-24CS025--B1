import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

const ORIGIN_HUBS = [
  { id: "hub-mumbai", name: "Mumbai Hub" },
  { id: "hub-delhi", name: "Delhi Hub" },
  { id: "hub-bengaluru", name: "Bengaluru Hub" },
  { id: "hub-chennai", name: "Chennai Hub" },
  { id: "hub-kolkata", name: "Kolkata Hub" },
  { id: "hub-hyderabad", name: "Hyderabad Hub" },
];

/**
 * Parcel booking page with a controlled form, live charge estimation,
 * and POST /api/v1/parcels API integration.
 */
function BookParcelPage() {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [bookingReceipt, setBookingReceipt] = useState(null);

  // Calculate live estimated charge directly during rendering (no separate useState)
  const parsedWeight = parseFloat(weightKg);
  const baseCharge = parsedWeight > 0 ? 50 + 20 * parsedWeight : 0;
  const estimate =
    parsedWeight > 0
      ? Math.round(serviceType === "express" ? baseCharge * 1.5 : baseCharge)
      : 0;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBookingReceipt(null);

    if (!originHubId) {
      setError("Please select an origin hub.");
      return;
    }

    if (!destinationCity.trim() || destinationCity.trim().length < 2) {
      setError("Please enter a valid destination city.");
      return;
    }

    if (Number.isNaN(parsedWeight) || parsedWeight <= 0) {
      setError("Please enter a valid parcel weight greater than 0 kg.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        // Send only booking details; backend calculates the authoritative charge
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Unable to book parcel. Please try again."
        );
      }

      const createdParcel = data.parcel || data.data || data;

      setBookingReceipt({
        trackingId: createdParcel.trackingId,
        destinationCity: createdParcel.destinationCity || destinationCity.trim(),
        weightKg: createdParcel.weightKg || parsedWeight,
        serviceType: createdParcel.serviceType || serviceType,
        charge: createdParcel.charge,
      });

      setOriginHubId("");
      setDestinationCity("");
      setWeightKg("");
      setServiceType("standard");
    } catch (err) {
      setError(
        err.message || "Unable to connect to the server. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Book a Parcel</h1>
        <p>
          Fill in shipment details below to get an instant rate and book your
          courier.
        </p>
      </div>

      <div className="booking-grid">
        {/* Controlled Booking Form */}
        <div className="card">
          {error && <div className="alert alert-error">{error}</div>}

          {bookingReceipt && (
            <div className="alert alert-success">
              <strong>Parcel Booked Successfully!</strong> Tracking ID:{" "}
              <strong>{bookingReceipt.trackingId}</strong> — Destination:{" "}
              {bookingReceipt.destinationCity} ({bookingReceipt.weightKg} kg,{" "}
              {bookingReceipt.serviceType})
              {bookingReceipt.charge !== undefined && (
                <>
                  {" "}
                  — Server Charge: <strong>₹{bookingReceipt.charge}</strong>
                </>
              )}
              .
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="origin-hub" className="form-label">
                Origin Hub
              </label>
              <select
                id="origin-hub"
                className="form-control"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={submitting}
              >
                <option value="">-- Select Origin Hub --</option>
                {ORIGIN_HUBS.map((hub) => (
                  <option key={hub.id} value={hub.id}>
                    {hub.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="destination-city" className="form-label">
                Destination City
              </label>
              <input
                id="destination-city"
                type="text"
                className="form-control"
                placeholder="e.g. Pune"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="weight-kg" className="form-label">
                Weight (kg)
              </label>
              <input
                id="weight-kg"
                type="number"
                min="0.1"
                step="0.1"
                className="form-control"
                placeholder="e.g. 2"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <span className="form-label">Service Type</span>
              <div className="radio-group">
                <label
                  className={`radio-option ${
                    serviceType === "standard" ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="serviceType"
                    value="standard"
                    checked={serviceType === "standard"}
                    onChange={(e) => setServiceType(e.target.value)}
                    disabled={submitting}
                  />
                  <span>Standard (1x)</span>
                </label>

                <label
                  className={`radio-option ${
                    serviceType === "express" ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="serviceType"
                    value="express"
                    checked={serviceType === "express"}
                    onChange={(e) => setServiceType(e.target.value)}
                    disabled={submitting}
                  />
                  <span>Express (1.5x)</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting}
            >
              {submitting ? "Booking Parcel..." : "Book Parcel"}
            </button>
          </form>
        </div>

        {/* Live Estimate Summary Card */}
        <aside className="estimate-card">
          <h2>Live Estimated Charge</h2>
          <p className="estimate-subtitle">
            Updates automatically as you enter parcel weight and service type.
          </p>

          <div className="estimate-amount">₹{estimate}</div>

          <div className="estimate-breakdown">
            <div className="estimate-row">
              <span>Base + Weight Fee</span>
              <span>
                {parsedWeight > 0
                  ? `₹50 + (20 × ${parsedWeight}) = ₹${Math.round(baseCharge)}`
                  : "₹0"}
              </span>
            </div>
            <div className="estimate-row">
              <span>Service Multiplier</span>
              <span>
                {serviceType === "express" ? "1.5x (Express)" : "1x (Standard)"}
              </span>
            </div>
            <div className="estimate-row">
              <span>Estimated Total</span>
              <strong>₹{estimate}</strong>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default BookParcelPage;
