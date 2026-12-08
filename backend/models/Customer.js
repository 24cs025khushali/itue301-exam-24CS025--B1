const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      match: [/^[0-9]{10,15}$/, "Phone must be 10 to 15 digits"],
    },
    role: {
      type: String,
      enum: {
        values: ["customer", "agent", "admin"],
        message: "Role must be customer, agent, or admin",
      },
      default: "customer",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Customer", customerSchema);
