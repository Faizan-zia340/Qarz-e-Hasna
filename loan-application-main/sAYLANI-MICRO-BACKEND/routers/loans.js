import express from "express";
import { body, validationResult } from "express-validator";
import Loan from "../models/Loan.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

function generateToken() {
  return `TOKEN-${Math.floor(1000 + Math.random() * 9000)}`;
}

// Submit a new loan application (logged-in users only)
router.post(
  "/",
  requireAuth,
  [
    body("category").notEmpty().withMessage("Loan category is required"),
    body("amount").isNumeric().withMessage("Loan amount must be a number"),
    body("termYears").isNumeric().withMessage("Loan term is required"),
    body("address").notEmpty().withMessage("Address is required"),
    body("phone")
      .matches(/^0\d{10,11}$/)
      .withMessage("Enter a valid phone number (e.g. 03XXXXXXXXX)"),
    body("guarantors").isArray({ min: 1 }).withMessage("At least one guarantor is required"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: "Validation failed", errors: errors.array() });
    }

    try {
      const { category, subcategory, amount, termYears, address, phone, guarantors } = req.body;

      const loan = await Loan.create({
        user: req.user.id,
        category,
        subcategory,
        amount,
        termYears,
        address,
        phone,
        guarantors,
        token: generateToken(),
      });

      res.status(201).json({ message: "Loan application submitted successfully", loan });
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

// Get the logged-in user's own applications
router.get("/my", requireAuth, async (req, res) => {
  try {
    const loans = await Loan.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ loans });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Admin: get all applications
router.get("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const loans = await Loan.find().populate("user", "name email cnic").sort({ createdAt: -1 });
    res.status(200).json({ loans });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Admin: approve/reject an application
router.put("/:id/status", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!["pending", "approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const loan = await Loan.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!loan) {
      return res.status(404).json({ message: "Loan application not found" });
    }

    res.status(200).json({ message: "Status updated", loan });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

export default router;
