const mongoose = require('mongoose');

const transferSchema = new mongoose.Schema({
  assetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
  assetName: { type: String, required: true },
  assetType: { type: String, required: true },
  fromBase: { type: String, required: true },
  toBase: { type: String, required: true },
  quantity: { type: Number, required: true },
  transferredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: { type: Date, default: Date.now },
  notes: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Transfer', transferSchema);
