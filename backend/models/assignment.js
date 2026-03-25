const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  assetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
  assetName: { type: String, required: true },
  assetType: { type: String, required: true },
  base: { type: String, required: true },
  assignedTo: { type: String, required: true }, // person or unit
  quantity: { type: Number, required: true },
  status: {
    type: String,
    enum: ['assigned', 'expended', 'returned'],
    default: 'assigned',
  },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: { type: Date, default: Date.now },
  notes: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Assignment', assignmentSchema);
