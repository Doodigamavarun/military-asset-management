const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/auth');
const Transfer = require('../models/transfer');
const Asset = require('../models/asset');

// GET all transfers
router.get('/', auth, async (req, res) => {
  try {
    const { base, assetType, startDate, endDate } = req.query;
    const filter = {};
    if (assetType) filter.assetType = assetType;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    if (req.user.role === 'Base Commander') {
      filter.$or = [{ fromBase: req.user.base }, { toBase: req.user.base }];
    } else if (base) {
      filter.$or = [{ fromBase: base }, { toBase: base }];
    }

    const transfers = await Transfer.find(filter).populate('transferredBy', 'username role');
    res.json(transfers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create transfer
router.post('/', auth, requireRole('Admin', 'Logistics Officer'), async (req, res) => {
  try {
    const { assetId, assetName, assetType, fromBase, toBase, quantity, notes } = req.body;

    // Check source base has enough
    const sourceAsset = await Asset.findOne({ assetName, base: fromBase });
    if (!sourceAsset || sourceAsset.quantity < quantity) {
      return res.status(400).json({ message: 'Insufficient asset quantity at source base' });
    }

    // Deduct from source
    sourceAsset.quantity -= quantity;
    sourceAsset.closingBalance = sourceAsset.quantity;
    await sourceAsset.save();

    // Add to destination
    let destAsset = await Asset.findOne({ assetName, base: toBase });
    if (destAsset) {
      destAsset.quantity += quantity;
      destAsset.closingBalance = destAsset.quantity;
    } else {
      destAsset = new Asset({ assetName, assetType, base: toBase, quantity, openingBalance: 0, closingBalance: quantity });
    }
    await destAsset.save();

    const transfer = new Transfer({
      assetId: sourceAsset._id, assetName, assetType, fromBase, toBase, quantity, notes,
      transferredBy: req.user.id,
    });
    await transfer.save();

    res.status(201).json(transfer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
