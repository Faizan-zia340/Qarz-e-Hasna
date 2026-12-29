import express from "express";
import mongoose from "mongoose";
import Loan from "../models/Loan.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { rateLimit, botCheck, cleanString } from "../middleware/security.js";

const router = express.Router();

const CATEGORIES = {
  "Wedding Loans": ["Valima", "Furniture", "Valima Food", "Jahez"],
  "Home Construction Loans": [""],
  "Business Startup Loans": ["Buy Stall", "Advance Rent for Shop", "Shop Assets", "Shop Machinery"],
  "Education Loans": ["University Fees", "Child Fees Loan"],
};
const CNIC = /^(\d{13}|\d{5}-\d{7}-\d{1})$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function generateToken() {
  return `TOKEN-${Math.floor(1000 + Math.random() * 9000)}`;
}

router.post(
  "/",
  requireAuth,
  rateLimit({ windowMs: 60 * 60 * 1000, max: 5, key: (req) => req.user.id }),
  botCheck,
  async (req, res) => {
    const category = cleanString(req.body.category, 60);
    const subcategory = cleanString(req.body.subcategory, 60);
    const amount = Number(req.body.amount);
    const termYears = Number(req.body.termYears);
    const address = cleanString(req.body.address, 300);
    const phone = cleanString(req.body.phone, 12);
    const guarantors = Array.isArray(req.body.guarantors) ? req.body.guarantors : [];

    if (!CATEGORIES[category]) return res.status(400).json({ message: "Select a valid loan category" });
    if (subcategory && !CATEGORIES[category].includes(subcategory)) {
      return res.status(400).json({ message: "Select a valid subcategory" });
    }
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000) {
      return res.status(400).json({ message: "Loan amount must be between 1 and 1,000,000" });
    }
    if (!Number.isInteger(termYears) || termYears < 1 || termYears > 5) {
      return res.status(400).json({ message: "Loan term must be 1 to 5 years" });
    }
    if (address.length < 8) return res.status(400).json({ message: "Enter your full address" });
    if (!/^03\d{9}$/.test(phone)) return res.status(400).json({ message: "Enter a valid phone number (e.g. 03XXXXXXXXX)" });
    if (guarantors.length !== 2) return res.status(400).json({ message: "Two guarantors are required" });

    const cleanGuarantors = guarantors.map((g) => ({
      name: cleanString(g?.name, 80),
      email: cleanString(g?.email, 120).toLowerCase(),
      location: cleanString(g?.location, 120),
      cnic: cleanString(g?.cnic, 15),
    }));
    for (const g of cleanGuarantors) {
      if (g.name.length < 2 || !EMAIL.test(g.email) || !g.location || !CNIC.test(g.cnic)) {
        return res.status(400).json({ message: "Enter valid details for both guarantors" });
      }
    }

    try {
      const loan = await Loan.create({
        user: req.user.id,
        category,
        subcategory,
        amount,
        termYears,
        address,
        phone,
        guarantors: cleanGuarantors,
        token: generateToken(),
      });
      res.status(201).json({ message: "Loan application submitted successfully", loan });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

router.get("/my", requireAuth, async (req, res) => {
  try {
    const loans = await Loan.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(50).lean();
    res.status(200).json({ loans });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const loans = await Loan.find().populate("user", "name email cnic").sort({ createdAt: -1 }).limit(200).lean();
    res.status(200).json({ loans });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id/status", requireAuth, requireAdmin, async (req, res) => {
  const { status } = req.body || {};
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid application id" });
  }
  if (!["pending", "approved", "rejected"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }
  try {
    const loan = await Loan.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!loan) return res.status(404).json({ message: "Loan application not found" });
    res.status(200).json({ message: "Status updated", loan });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
