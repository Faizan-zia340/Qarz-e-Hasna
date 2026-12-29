import mongoose from "mongoose";

const guarantorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    location: { type: String, required: true },
    cnic: { type: String, required: true },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ["pending", "approved", "rejected"] },
    at: { type: Date, default: Date.now },
    by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { _id: false }
);

const repaymentSchema = new mongoose.Schema({
  amount: { type: Number, required: true, min: 1 },
  paidAt: { type: Date, default: Date.now },
  note: { type: String, maxlength: 200 },
  markedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
});

const loanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: String, required: true },
    subcategory: { type: String },
    amount: { type: Number, required: true },
    termYears: { type: Number, required: true },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    guarantors: { type: [guarantorSchema], required: true },
    token: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    approvedAt: { type: Date },
    statusHistory: { type: [statusHistorySchema], default: [] },
    repayments: { type: [repaymentSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("Loan", loanSchema);
