const mongoose = require("mongoose");

const tradeSchema = new mongoose.Schema(
  {
    buyOrderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    sellOrderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    amount: { type: String, required: true },
    price: { type: String, required: true },
    txHash: { type: String },
    status: { type: String, enum: ["pending", "settled", "failed"], default: "pending" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Trade", tradeSchema);