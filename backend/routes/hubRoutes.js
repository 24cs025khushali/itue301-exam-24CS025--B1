const express = require("express");
const mongoose = require("mongoose");
const Hub = require("../models/Hub");
const cache = require("../config/cache");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const router = express.Router();

const HUBS_CACHE_KEY = "hubs:all";

/**
 * GET /api/v1/hubs
 * Public route. Serves hubs from node-cache when available (X-Cache: HIT),
 * otherwise fetches from MongoDB, caches for 60s, and sets X-Cache: MISS.
 */
router.get("/", async (req, res, next) => {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);

    if (cachedHubs !== undefined) {
      res.set("X-Cache", "HIT");
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 });
    const plainHubs = hubs.map((hub) =>
      typeof hub.toObject === "function" ? hub.toObject() : hub
    );

    cache.set(HUBS_CACHE_KEY, plainHubs);
    res.set("X-Cache", "MISS");

    return res.status(200).json({
      success: true,
      hubs: plainHubs,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/v1/hubs/:id
 * Agent only. Toggles a hub's isOperational flag and invalidates the hubs:all cache.
 */
router.patch("/:id", authGuard, authorize("agent"), async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid hub ID format.",
      });
    }

    const hub = await Hub.findById(id);

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: "Hub not found.",
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    // Invalidate cache only after successful database update
    cache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
