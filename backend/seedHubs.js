require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Hub = require("./models/Hub");

const SAMPLE_HUBS = [
  {
    name: "Ahmedabad Central Hub",
    city: "Ahmedabad",
    pincode: "380001",
    isOperational: true,
  },
  {
    name: "Vadodara Hub",
    city: "Vadodara",
    pincode: "390001",
    isOperational: true,
  },
  {
    name: "Surat Hub",
    city: "Surat",
    pincode: "395003",
    isOperational: false,
  },
];

async function seedHubs() {
  try {
    await connectDB();

    for (const hubData of SAMPLE_HUBS) {
      // Check-and-upsert by hub name so repeated runs never create duplicates
      const existingHub = await Hub.findOne({ name: hubData.name });

      const savedHub = await Hub.findOneAndUpdate(
        { name: hubData.name },
        { $set: hubData },
        { upsert: true, new: true, runValidators: true }
      );

      const action = existingHub ? "Updated" : "Inserted";
      console.log(
        `${action} hub: ${savedHub.name} (${savedHub.city} - ${savedHub.pincode}) | Operational: ${savedHub.isOperational} | ID: ${savedHub._id}`
      );
    }

    console.log("Hub seeding completed successfully.");
  } catch (error) {
    console.error("Hub seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
    console.log("MongoDB connection closed.");
  }
}

seedHubs();
