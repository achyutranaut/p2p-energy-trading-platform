const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    householdId: { type: mongoose.Schema.Types.ObjectId, ref: 'Household', required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['info', 'success', 'warning', 'error'], default: 'info' },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ householdId: 1, read: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
