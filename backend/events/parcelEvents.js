const EventEmitter = require("events");

class ParcelEvents extends EventEmitter {}

// Export a single shared EventEmitter instance
module.exports = new ParcelEvents();
