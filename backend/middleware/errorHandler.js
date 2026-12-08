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
 * Maps Mongoose ValidationError, duplicate key (11000), CastError, and server errors
 * into structured JSON without exposing raw stack traces.
 */
function errorHandler(err, req, res, next) {
  // A. Mongoose ValidationError -> HTTP 400 with list of validation messages
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  // B. MongoDB Duplicate Key Error (11000) -> HTTP 409
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Email or tracking ID already exists",
    });
  }

  // C. Mongoose CastError (invalid ObjectId) -> HTTP 400
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid ID format.",
    });
  }

  // D. Other errors -> HTTP 500 (or explicit non-500 statusCode)
  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500
      ? "Internal server error"
      : err.message || "Request failed";

  return res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = { notFoundHandler, errorHandler };
