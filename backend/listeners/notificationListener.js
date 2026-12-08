const parcelEvents = require("../events/parcelEvents");

/**
 * Registers the background notification listener for "parcel-booked" events.
 * Simulates a 2-second SMS notification without blocking the HTTP response.
 */
parcelEvents.on("parcel-booked", ({ trackingId, destinationCity, email } = {}) => {
  try {
    if (!trackingId) {
      throw new Error("Missing trackingId in parcel-booked event payload.");
    }

    console.log(`[NOTIFY] start - ${new Date().toISOString()}`);

    setTimeout(() => {
      try {
        console.log(
          `[NOTIFY] done - ${new Date().toISOString()} (Tracking: ${trackingId}, Destination: ${destinationCity}, Email: ${email || "N/A"})`
        );
      } catch (innerError) {
        console.error("[NOTIFY] error:", innerError.message);
      }
    }, 2000);
  } catch (error) {
    console.error("[NOTIFY] error:", error.message);
  }
});
