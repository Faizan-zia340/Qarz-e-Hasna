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
    token: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Loan", loanSchema);
