const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
  assetName: { type: String, required: true },
  assetType: {
    type: String,
    enum: ['Vehicle', 'Weapon', 'Ammunition', 'Equipment'],
    required: true,
  },
  base: { type: String, required: true },
  quantity: { type: Number, required: true, default: 0 },
  openingBalance: { type: Number, default: 0 },
  closingBalance: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Asset', assetSchema);
