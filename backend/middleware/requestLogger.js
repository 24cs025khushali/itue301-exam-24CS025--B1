/**
 * Global request logger middleware.
 * Logs every completed request in format: [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
 */
function requestLogger(req, res, next) {
  const startTime = Date.now();

  res.on("finish", () => {
    const responseTime = Date.now() - startTime;
    console.log(
      `[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${responseTime} ms]`
    );
  });

  next();
}

module.exports = requestLogger;
