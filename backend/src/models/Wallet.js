const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema(
  {
    householdId: { type: mongoose.Schema.Types.ObjectId, ref: 'Household' },
    address: { type: String, required: true, unique: true, lowercase: true },
    cachedBalance: { type: String, default: '0' },
    lastSyncedBlock: { type: Number, default: 0 },
  },
  { timestamps: true }
);

walletSchema.index({ address: 1 });

module.exports = mongoose.model('Wallet', walletSchema);
