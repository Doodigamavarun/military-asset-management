const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/auth');
const Purchase = require('../models/purchase');
const Asset = require('../models/asset');

// GET all purchases (Admin, Logistics Officer)
router.get('/', auth, async (req, res) => {
  try {
    const { base, assetType, startDate, endDate } = req.query;
    const filter = {};
    if (base) filter.base = base;
    if (assetType) filter.assetType = assetType;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    // Base Commander sees only their base
    if (req.user.role === 'Base Commander') filter.base = req.user.base;

    const purchases = await Purchase.find(filter).populate('purchasedBy', 'username role');
    res.json(purchases);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create purchase (Admin, Logistics Officer)
router.post('/', auth, requireRole('Admin', 'Logistics Officer'), async (req, res) => {
  try {
    const { assetName, assetType, base, quantity, notes } = req.body;

    const purchase = new Purchase({
      assetName, assetType, base, quantity, notes,
      purchasedBy: req.user.id,
    });
    await purchase.save();

    // Update or create asset balance
    let asset = await Asset.findOne({ assetName, base });
    if (asset) {
      asset.quantity += quantity;
      asset.closingBalance = asset.quantity;
    } else {
      asset = new Asset({ assetName, assetType, base, quantity, openingBalance: 0, closingBalance: quantity });
    }
    await asset.save();

    res.status(201).json(purchase);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
