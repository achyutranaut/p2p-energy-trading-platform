const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    householdId: { type: mongoose.Schema.Types.ObjectId, ref: "Household", required: true },
    walletAddress: { type: String, required: true, lowercase: true },
    type: { type: String, enum: ["buy", "sell"], required: true },
    amount: { type: String, required: true },
    price: { type: String, required: true },
    status: {
      type: String,
      enum: ["open", "matched", "cancelled", "expired"],
      default: "open",
    },
    nonce: { type: Number, required: true },
    deadline: { type: Number, required: true },
    signature: { type: String, required: true },
  },
  { timestamps: true }
);

orderSchema.index({ status: 1, price: 1, createdAt: 1 });

module.exports = mongoose.model("Order", orderSchema);