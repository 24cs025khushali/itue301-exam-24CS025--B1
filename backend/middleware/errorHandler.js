/**
 * Handles requests that do not match any registered route.
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Global error-handling middleware registered last in server.js.
 * Returns structured JSON without exposing stack traces or sensitive fields.
 */
function errorHandler(err, req, res, next) {
  // Duplicate key error from MongoDB (e.g., duplicate email)
  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || "field";
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${duplicateField}. Please use a different one.`,
    });
  }

  // Mongoose schema validation error
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: messages.join(", "),
    });
  }

  // Invalid MongoDB ObjectId format
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid ID format.",
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500
      ? "Internal server error."
      : err.message || "Request failed.";

  return res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = { notFoundHandler, errorHandler };
