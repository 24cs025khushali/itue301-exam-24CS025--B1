/**
 * Validates POST /api/v1/parcels request body before any database call.
 */
function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  if (
    originHubId === undefined ||
    originHubId === null ||
    String(originHubId).trim().length === 0
  ) {
    return res.status(400).json({
      success: false,
      message: "originHubId is required.",
    });
  }

  if (
    typeof destinationCity !== "string" ||
    destinationCity.trim().length === 0
  ) {
    return res.status(400).json({
      success: false,
      message: "destinationCity must be a non-empty string.",
    });
  }

  const parsedWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === "" ||
    typeof weightKg === "boolean" ||
    Number.isNaN(parsedWeight) ||
    parsedWeight <= 0
  ) {
    return res.status(400).json({
      success: false,
      message: "weightKg must be a valid number greater than zero.",
    });
  }

  if (
    serviceType !== undefined &&
    serviceType !== "standard" &&
    serviceType !== "express"
  ) {
    return res.status(400).json({
      success: false,
      message: "serviceType must be either 'standard' or 'express'.",
    });
  }

  next();
}

module.exports = validateParcel;
