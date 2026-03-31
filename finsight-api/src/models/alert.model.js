const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assetSymbol: { type: String, required: true, uppercase: true },
    condition: {
      type: String,
      enum: ['price_above', 'price_below', 'pnl_above', 'pnl_below', 'health_below'],
      required: true,
    },
    threshold: { type: Number, required: true },
    channels: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: false },
      webhook: { type: Boolean, default: false },
    },
    isActive: { type: Boolean, default: true },
    lastTriggered: { type: Date, default: null },
    triggerCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Alert', alertSchema);
