const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema(
  {
    symbol: {
      type: String,
      required: [true, 'Symbol is required'],
      uppercase: true,
      trim: true,
    },
    name: { type: String, required: true },
    category: {
      type: String,
      enum: ['equity', 'crypto', 'mutualfund', 'etf', 'other'],
      default: 'equity',
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0.0001, 'Quantity must be positive'],
    },
    buyPrice: {
      type: Number,
      required: [true, 'Buy price is required'],
      min: [0, 'Buy price cannot be negative'],
    },
    currentPrice: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Virtual: current value
assetSchema.virtual('currentValue').get(function () {
  return this.quantity * this.currentPrice;
});

// Virtual: invested value
assetSchema.virtual('investedValue').get(function () {
  return this.quantity * this.buyPrice;
});

// Virtual: P&L
assetSchema.virtual('pnl').get(function () {
  return this.currentValue - this.investedValue;
});

// Virtual: P&L %
assetSchema.virtual('pnlPercent').get(function () {
  if (this.investedValue === 0) return 0;
  return ((this.pnl / this.investedValue) * 100).toFixed(2);
});

const portfolioSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    assets: [assetSchema],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

module.exports = mongoose.model('Portfolio', portfolioSchema);
