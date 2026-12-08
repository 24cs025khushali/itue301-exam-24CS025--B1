// Colour-map object for parcel status badges
const STATUS_COLOURS = {
  booked: "#2563eb",
  "in-transit": "#f97316",
  "out-for-delivery": "#7c3aed",
  delivered: "#16a34a",
  cancelled: "#64748b",
};

/**
 * Presentational card component displaying a single parcel's details.
 * Accepts exactly: trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel.
 */
function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColour = STATUS_COLOURS[status] || "#64748b";

  return (
    <article className="parcel-card">
      <div>
        <div className="parcel-card-top">
          <div>
            <span className="parcel-field-label">Tracking ID</span>
            <h3 className="parcel-id">{trackingId}</h3>
          </div>

          <div className="badge-group">
            {serviceType === "express" && (
              <span className="express-tag">EXPRESS</span>
            )}
            <span
              className="status-badge"
              style={{ backgroundColor: badgeColour }}
            >
              {status}
            </span>
          </div>
        </div>

        <div className="parcel-details">
          <div>
            <span className="parcel-field-label">Destination</span>
            <span className="parcel-field-value">{destinationCity}</span>
          </div>

          <div>
            <span className="parcel-field-label">Weight</span>
            <span className="parcel-field-value">{weightKg} kg</span>
          </div>

          <div>
            <span className="parcel-field-label">Service Type</span>
            <span
              className="parcel-field-value"
              style={{ textTransform: "capitalize" }}
            >
              {serviceType}
            </span>
          </div>

          <div>
            <span className="parcel-field-label">Charge</span>
            <span className="parcel-field-value">₹{charge}</span>
          </div>
        </div>
      </div>

      {/* Show Cancel button only when parcel status is "booked" */}
      {status === "booked" && (
        <button
          type="button"
          className="btn btn-danger btn-full"
          onClick={() => onCancel(trackingId)}
        >
          Cancel Parcel
        </button>
      )}
    </article>
  );
}

export default ParcelCard;
