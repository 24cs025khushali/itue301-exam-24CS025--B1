const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Customer = require("../models/Customer");

const router = express.Router();

/**
 * POST /api/v1/auth/register
 * Public route. Registers a new customer (role is always forced to "customer").
 */
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "name, email, and password are required.",
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long.",
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existingCustomer = await Customer.findOne({ email: normalizedEmail });

    if (existingCustomer) {
      return res.status(409).json({
        success: false,
        message: "Email or tracking ID already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    // Always assign role = "customer", ignoring any role sent by client
    const customerData = {
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "customer",
    };

    if (phone !== undefined && String(phone).trim() !== "") {
      customerData.phone = String(phone).trim();
    }

    const customer = await Customer.create(customerData);

    return res.status(201).json({
      success: true,
      customer: {
        _id: customer._id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        role: customer.role,
        createdAt: customer.createdAt,
      },
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/v1/auth/login
 * Public route. Explicitly selects password (since select: false is set on schema)
 * and issues a 1-hour JWT.
 */
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const customer = await Customer.findOne({ email: normalizedEmail }).select(
      "+password"
    );

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      String(password),
      customer.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      {
        id: customer._id,
        role: customer.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.status(200).json({
      success: true,
      token,
      customer: {
        _id: customer._id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        role: customer.role,
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
