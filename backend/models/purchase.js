const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema({
  assetName: { type: String, required: true },
  assetType: {
    type: String,
    enum: ['Vehicle', 'Weapon', 'Ammunition', 'Equipment'],
    required: true,
  },
  base: { type: String, required: true },
  quantity: { type: Number, required: true },
  purchasedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: { type: Date, default: Date.now },
  notes: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Purchase', purchaseSchema);
