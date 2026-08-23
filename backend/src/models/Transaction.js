const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    tradeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trade' },
    from: { type: String, required: true, lowercase: true },
    to: { type: String, required: true, lowercase: true },
    amount: { type: String, required: true },
    txHash: { type: String, required: true, unique: true },
    blockNumber: { type: Number },
    gasUsed: { type: String },
  },
  { timestamps: true }
);

transactionSchema.index({ txHash: 1 });
transactionSchema.index({ from: 1 });
transactionSchema.index({ to: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
