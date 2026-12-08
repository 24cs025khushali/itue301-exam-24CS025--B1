require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const requestLogger = require("./middleware/requestLogger");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");
const authRoutes = require("./routes/authRoutes");
const hubRoutes = require("./routes/hubRoutes");
const parcelRoutes = require("./routes/parcelRoutes");

// Register background event listener once at startup
require("./listeners/notificationListener");

const app = express();

// 1. Global request logger
app.use(requestLogger);

// 2. JSON body parser (and CORS for Task 2 React frontend)
app.use(express.json());
app.use(cors());

// 3. Register API routers
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/hubs", hubRoutes);
app.use("/api/v1/parcels", parcelRoutes);

// 4. Register 404 handler for unknown routes
app.use(notFoundHandler);

// 5. Register global error handler LAST
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`SwiftParcel backend running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

startServer();
