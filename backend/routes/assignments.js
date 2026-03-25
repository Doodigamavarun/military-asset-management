const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/auth');
const Assignment = require('../models/assignment');
const Asset = require('../models/asset');

// GET all assignments/expenditures
router.get('/', auth, async (req, res) => {
  try {
    const { base, assetType, status, startDate, endDate } = req.query;
    const filter = {};
    if (assetType) filter.assetType = assetType;
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    if (req.user.role === 'Base Commander') filter.base = req.user.base;
    else if (base) filter.base = base;

    const assignments = await Assignment.find(filter).populate('assignedBy', 'username role');
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create assignment
router.post('/', auth, requireRole('Admin', 'Base Commander'), async (req, res) => {
  try {
    const { assetName, assetType, base, assignedTo, quantity, status, notes } = req.body;

    const asset = await Asset.findOne({ assetName, base });
    if (!asset || asset.quantity < quantity) {
      return res.status(400).json({ message: 'Insufficient asset quantity' });
    }

    asset.quantity -= quantity;
    asset.closingBalance = asset.quantity;
    await asset.save();

    const assignment = new Assignment({
      assetId: asset._id, assetName, assetType, base, assignedTo, quantity, status: status || 'assigned', notes,
      assignedBy: req.user.id,
    });
    await assignment.save();
    res.status(201).json(assignment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH update assignment status
router.patch('/:id', auth, requireRole('Admin', 'Base Commander'), async (req, res) => {
  try {
    const assignment = await Assignment.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
