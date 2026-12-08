import { useState } from "react";
import ParcelCard from "../components/ParcelCard";

const INITIAL_PARCELS = [
  {
    trackingId: "SP-104201",
    destinationCity: "Pune",
    weightKg: 2,
    serviceType: "express",
    status: "booked",
    charge: 135,
  },
  {
    trackingId: "SP-104202",
    destinationCity: "Jaipur",
    weightKg: 3.5,
    serviceType: "standard",
    status: "in-transit",
    charge: 120,
  },
  {
    trackingId: "SP-104203",
    destinationCity: "Ahmedabad",
    weightKg: 1.5,
    serviceType: "express",
    status: "out-for-delivery",
    charge: 120,
  },
  {
    trackingId: "SP-104204",
    destinationCity: "Kochi",
    weightKg: 5,
    serviceType: "standard",
    status: "delivered",
    charge: 150,
  },
  {
    trackingId: "SP-104205",
    destinationCity: "Lucknow",
    weightKg: 1,
    serviceType: "standard",
    status: "cancelled",
    charge: 70,
  },
];

/**
 * Displays the user's parcels using the reusable ParcelCard component
 * and handles parcel cancellation in local state.
 */
function MyParcelsPage() {
  const [parcels, setParcels] = useState(INITIAL_PARCELS);

  // Update the selected parcel's status to "cancelled"
  function handleCancelParcel(trackingId) {
    setParcels((prevParcels) =>
      prevParcels.map((parcel) =>
        parcel.trackingId === trackingId
          ? { ...parcel, status: "cancelled" }
          : parcel
      )
    );
  }

  return (
    <section>
      <div className="page-header">
        <h1>My Parcels</h1>
        <p>
          Track shipment status or cancel bookings that are still in{" "}
          <strong>booked</strong> state.
        </p>
      </div>

      <div className="parcels-grid">
        {parcels.map((parcel) => (
          <ParcelCard
            key={parcel.trackingId}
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
    </section>
  );
}

export default MyParcelsPage;
