const mongoose = require("mongoose");
const crypto = require("crypto");

const householdSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    walletAddress: { type: String, required: true, unique: true, lowercase: true },
    nonce: {
      type: String,
      default: () => crypto.randomBytes(16).toString("hex"),
    },
    role: { type: String, enum: ["household", "admin"], default: "household" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Household", householdSchema);