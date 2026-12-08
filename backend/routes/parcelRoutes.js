const crypto = require("crypto");
const express = require("express");
const mongoose = require("mongoose");
const Hub = require("../models/Hub");
const Parcel = require("../models/Parcel");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");

const router = express.Router();

// Allowed one-step forward status progression for agents
const NEXT_PARCEL_STATUS = {
  booked: "in-transit",
  "in-transit": "out-for-delivery",
  "out-for-delivery": "delivered",
};

/**
 * Generates a unique tracking ID in the format SP-XXXXXX.
 */
function generateTrackingId() {
  const randomCode = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `SP-${randomCode}`;
}

/**
 * POST /api/v1/parcels
 * Customer only. Validates input, checks hub status, computes charge on backend,
 * generates unique trackingId, and creates parcel with status "booked".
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
        return res.status(404).json({
          success: false,
          message: "Origin hub not found.",
        });
      }

      if (!originHub.isOperational) {
        return res.status(400).json({
          success: false,
          message: "Selected origin hub is currently not operational.",
        });
      }

      const parsedWeight = Number(weightKg);
      let charge = 50 + 20 * parsedWeight;
      if (serviceType === "express") {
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
        serviceType,
        charge,
        status: "booked",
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
 * Customer only. Returns parcels belonging strictly to req.user.id.
 */
router.get("/my", authGuard, authorize("customer"), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate("originHubId", "name city pincode isOperational")
      .populate("customerId", "name email phone role")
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
 * Agent only. Advances parcel status strictly one step forward.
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

      const nextStatus = NEXT_PARCEL_STATUS[parcel.status];

      if (!nextStatus) {
        return res.status(400).json({
          success: false,
          message: `Parcel status '${parcel.status}' cannot be updated further.`,
        });
      }

      // If client explicitly specifies a target status, reject skipping or backwards moves
      if (req.body && req.body.status !== undefined && req.body.status !== nextStatus) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from '${parcel.status}' to '${req.body.status}'. Next allowed status is '${nextStatus}'.`,
        });
      }

      parcel.status = nextStatus;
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
