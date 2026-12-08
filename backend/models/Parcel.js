const mongoose = require("mongoose");

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: [true, "Tracking ID is required"],
      unique: true,
      trim: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Customer reference is required"],
    },
    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hub",
      required: [true, "Origin hub reference is required"],
    },
    destinationCity: {
      type: String,
      required: [true, "Destination city is required"],
      trim: true,
    },
    weightKg: {
      type: Number,
      required: [true, "Weight is required"],
      min: [0.1, "weightKg must be at least 0.1"],
      max: [30, "weightKg cannot exceed 30"],
    },
    serviceType: {
      type: String,
      enum: {
        values: ["standard", "express"],
        message: "serviceType must be standard or express",
      },
      default: "standard",
    },
    charge: {
      type: Number,
      min: [0, "Charge cannot be negative"],
    },
    status: {
      type: String,
      enum: {
        values: [
          "booked",
          "in-transit",
          "out-for-delivery",
          "delivered",
          "cancelled",
        ],
        message: "Invalid parcel status",
      },
      default: "booked",
    },
  },
  { timestamps: true }
);

// Compound index to efficiently fetch a customer's newest parcels first
parcelSchema.index({
  customerId: 1,
  createdAt: -1,
});

module.exports = mongoose.model("Parcel", parcelSchema);
