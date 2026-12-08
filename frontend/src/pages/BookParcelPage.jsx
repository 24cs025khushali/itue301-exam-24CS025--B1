import { useState } from "react";

const ORIGIN_HUBS = [
  "Mumbai Hub",
  "Delhi Hub",
  "Bengaluru Hub",
  "Chennai Hub",
  "Kolkata Hub",
  "Hyderabad Hub",
];

/**
 * Parcel booking page with a controlled form and live charge estimation.
 */
function BookParcelPage() {
  const [originHub, setOriginHub] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");
  const [error, setError] = useState("");
  const [bookingReceipt, setBookingReceipt] = useState(null);

  // Calculate live estimated charge directly during rendering (no separate useState)
  const parsedWeight = parseFloat(weightKg);
  const baseCharge = parsedWeight > 0 ? 50 + 20 * parsedWeight : 0;
  const estimate =
    parsedWeight > 0
      ? Math.round(serviceType === "express" ? baseCharge * 1.5 : baseCharge)
      : 0;

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBookingReceipt(null);

    if (!originHub) {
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

    // Create mock booking confirmation (no API call in Task 1)
    const mockTrackingId = `SP-${Math.floor(100000 + Math.random() * 900000)}`;
    setBookingReceipt({
      trackingId: mockTrackingId,
      originHub,
      destinationCity: destinationCity.trim(),
      weightKg: parsedWeight,
      serviceType,
      charge: estimate,
    });

    setOriginHub("");
    setDestinationCity("");
    setWeightKg("");
    setServiceType("standard");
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
              <strong>{bookingReceipt.trackingId}</strong> —{" "}
              {bookingReceipt.originHub} to {bookingReceipt.destinationCity} (
              {bookingReceipt.weightKg} kg, {bookingReceipt.serviceType}) — Total
              Charge: <strong>₹{bookingReceipt.charge}</strong>.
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
                value={originHub}
                onChange={(e) => setOriginHub(e.target.value)}
              >
                <option value="">-- Select Origin Hub --</option>
                {ORIGIN_HUBS.map((hub) => (
                  <option key={hub} value={hub}>
                    {hub}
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
                  />
                  <span>Express (1.5x)</span>
                </label>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full">
              Book Parcel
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
              <span>{serviceType === "express" ? "1.5x (Express)" : "1x (Standard)"}</span>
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
