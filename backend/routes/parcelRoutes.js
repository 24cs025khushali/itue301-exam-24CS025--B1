const express = require("express");
const mongoose = require("mongoose");
const Customer = require("../models/Customer");
const Hub = require("../models/Hub");
const Parcel = require("../models/Parcel");
const parcelEvents = require("../events/parcelEvents");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");

const router = express.Router();

// Exact allowed parcel progression sequence
const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

/**
 * Generates a unique tracking ID in the format SP + timestamp + 4 random digits.
 */
function generateTrackingId() {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP${Date.now()}${randomDigits}`;
}

/**
 * Validates that an agent status update moves strictly one step forward in FLOW.
 */
function validateStatusTransition(currentStatus, requestedStatus) {
  if (currentStatus === "cancelled") {
    return {
      valid: false,
      message: "Cancelled parcels cannot be updated.",
    };
  }

  const currentIndex = FLOW.indexOf(currentStatus);

  if (currentIndex === -1 || currentIndex === FLOW.length - 1) {
    return {
      valid: false,
      message: "Delivered parcels cannot move further.",
    };
  }

  const nextStatus = FLOW[currentIndex + 1];

  if (requestedStatus !== undefined) {
    const requestedIndex = FLOW.indexOf(requestedStatus);

    if (requestedIndex === -1) {
      return {
        valid: false,
        message: `Invalid status '${requestedStatus}'.`,
      };
    }

    if (requestedIndex <= currentIndex) {
      return {
        valid: false,
        message: "Backward status movement is not allowed.",
      };
    }

    if (requestedIndex !== currentIndex + 1) {
      return {
        valid: false,
        message: `Cannot skip status. Next allowed status is '${nextStatus}'.`,
      };
    }
  }

  return { valid: true, nextStatus };
}

/**
 * POST /api/v1/parcels
 * Customer only. Validates origin hub exists and is operational,
 * computes charge on backend (ignoring client charge), generates trackingId, and saves parcel.
 */
router.post(
  "/",
  authGuard,
  authorize("customer"),
  validateParcel,
  async (req, res, next) => {
    try {
      const { originHubId, destinationCity, weightKg, serviceType } = req.body;
      const customerId = req.user.id;

      if (!mongoose.Types.ObjectId.isValid(originHubId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid originHubId format.",
        });
      }

      const originHub = await Hub.findById(originHubId);

      if (!originHub) {
        return res.status(400).json({
          success: false,
          message: "Origin hub does not exist.",
        });
      }

      if (!originHub.isOperational) {
        return res.status(400).json({
          success: false,
          message: "Selected origin hub is currently not operational.",
        });
      }

      const selectedServiceType = serviceType || "standard";
      const parsedWeight = Number(weightKg);

      // Calculate charge strictly on the backend
      let charge = 50 + 20 * parsedWeight;
      if (selectedServiceType === "express") {
        charge = charge * 1.5;
      }
      charge = Math.round(charge);

      const trackingId = generateTrackingId();

      const parcel = await Parcel.create({
        trackingId,
        customerId,
        originHubId: originHub._id,
        destinationCity: destinationCity.trim(),
        weightKg: parsedWeight,
        serviceType: selectedServiceType,
        charge,
        status: "booked",
      });

      const customer = await Customer.findById(customerId).select("email");

      // Emit event asynchronously in background without blocking HTTP 201 response
      parcelEvents.emit("parcel-booked", {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer ? customer.email : "",
      });

      return res.status(201).json({
        success: true,
        parcel,
      });
    } catch (err) {
      return next(err);
    }
  }
);

/**
 * GET /api/v1/parcels/my
 * Customer only. Returns parcels belonging to req.user.id sorted newest first,
 * with originHubId populated (name and city).
 */
router.get("/my", authGuard, authorize("customer"), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate("originHubId", "name city")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/v1/parcels/:id/cancel
 * Owner only. Cancels a parcel only if it belongs to req.user.id and status is "booked".
 */
router.patch("/:id/cancel", authGuard, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid parcel ID format.",
      });
    }

    const parcel = await Parcel.findById(id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found.",
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access forbidden. You can only cancel your own parcel.",
      });
    }

    if (parcel.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: `Parcel cannot be cancelled because its status is '${parcel.status}'.`,
      });
    }

    parcel.status = "cancelled";
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/v1/parcels/:id/status
 * Agent only. Advances parcel status strictly one step forward in FLOW.
 */
router.patch(
  "/:id/status",
  authGuard,
  authorize("agent"),
  async (req, res, next) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid parcel ID format.",
        });
      }

      const parcel = await Parcel.findById(id);

      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found.",
        });
      }

      const requestedStatus = req.body ? req.body.status : undefined;
      const transition = validateStatusTransition(parcel.status, requestedStatus);

      if (!transition.valid) {
        return res.status(400).json({
          success: false,
          message: transition.message,
        });
      }

      parcel.status = transition.nextStatus;
      await parcel.save();

      return res.status(200).json({
        success: true,
        parcel,
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
