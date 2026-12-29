import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { body, validationResult } from "express-validator";
import User from "../models/User.js";
import { rateLimit, botCheck, isDisposableEmail, cleanString } from "../middleware/security.js";
import { requireAuth } from "../middleware/auth.js";
import { maskCnic } from "../utils/loanView.js";

const router = express.Router();

// Register a new user
router.post(
  "/register",
  rateLimit({ windowMs: 60 * 60 * 1000, max: 5 }),
  botCheck,
  [
    body("name").isString().trim().isLength({ min: 2, max: 80 }).withMessage("Name is required"),
    body("email").isString().trim().toLowerCase().isEmail().isLength({ max: 120 }).withMessage("Valid email is required"),
    body("cnic")
      .matches(/^(\d{13}|\d{5}-\d{7}-\d{1})$/)
      .withMessage("Valid CNIC is required (e.g. 12345-1234567-1)"),
    body("password").isString().isLength({ min: 8, max: 72 }).withMessage("Password must be at least 8 characters"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: "Validation failed", errors: errors.array() });
    }

    const name = cleanString(req.body.name, 80);
    const email = cleanString(req.body.email, 120).toLowerCase();
    const cnic = cleanString(req.body.cnic, 15);
    const password = req.body.password;
    if (isDisposableEmail(email)) {
      return res.status(400).json({ message: "Please use a permanent email address" });
    }

    try {
      const existingUser = await User.findOne({ $or: [{ email }, { cnic }] });
      if (existingUser) {
        return res.status(400).json({ message: "Email or CNIC already in use" });
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      const user = await User.create({
        name,
        email,
        cnic,
        password: hashedPassword,
      });

      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: "1d",
      });

      res.status(201).json({
        message: "User registered successfully",
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
      });
    } catch (error) {
      console.error(error); res.status(500).json({ message: "Server error" });
    }
  }
);

// Login user
router.post(
  "/login",
  rateLimit({ windowMs: 15 * 60 * 1000, max: 10, key: (req) => `${req.ip}:${String(req.body?.email || "").toLowerCase()}` }),
  botCheck,
  [
    body("email").isString().trim().toLowerCase().isEmail().isLength({ max: 120 }).withMessage("Valid email is required"),
    body("password").isString().isLength({ min: 1, max: 72 }).withMessage("Password is required"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: "Validation failed", errors: errors.array() });
    }

    const email = cleanString(req.body.email, 120).toLowerCase();
    const password = req.body.password;

    try {
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ message: "Invalid credentials" });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: "1d",
      });

      res.status(200).json({
        message: "Login successful",
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
      });
    } catch (error) {
      console.error(error); res.status(500).json({ message: "Server error" });
    }
  }
);

// Own profile only, CNIC masked, password never included.
router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("name email cnic role createdAt").lean();
    if (!user) return res.status(404).json({ message: "Account not found" });
    res.status(200).json({
      user: { id: user._id, name: user.name, email: user.email, cnic: maskCnic(user.cnic), role: user.role, createdAt: user.createdAt },
    });
  } catch (error) {
    console.error(error); res.status(500).json({ message: "Server error" });
  }
});

export default router;
