require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const purchaseRoutes = require('./routes/purchases');
const transferRoutes = require('./routes/transfers');
const assignmentRoutes = require('./routes/assignments');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Request logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/military_assets')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/transfers', transferRoutes);
app.use('/api/assignments', assignmentRoutes);

// Dashboard summary route
app.get('/api/dashboard', require('./middleware/auth'), async (req, res) => {
  try {
    const Asset = require('./models/asset');
    const Transfer = require('./models/transfer');
    const Assignment = require('./models/assignment');

    const { base, assetType, startDate, endDate } = req.query;

    const assetFilter = {};
    if (base) assetFilter.base = base;
    if (assetType) assetFilter.assetType = assetType;

    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.date = {};
      if (startDate) dateFilter.date.$gte = new Date(startDate);
      if (endDate) dateFilter.date.$lte = new Date(endDate);
    }

    const assets = await Asset.find(assetFilter);
    const transfers = await Transfer.find({ ...dateFilter });
    const assignments = await Assignment.find({ ...dateFilter });

    const totalAssets = assets.reduce((sum, a) => sum + a.quantity, 0);
    const totalTransfers = transfers.length;
    const totalAssigned = assignments.filter(a => a.status === 'assigned').length;
    const totalExpended = assignments.filter(a => a.status === 'expended').reduce((sum, a) => sum + a.quantity, 0);

    res.json({
      totalAssets,
      totalTransfers,
      totalAssigned,
      totalExpended,
      assets,
      recentTransfers: transfers.slice(-5),
      recentAssignments: assignments.slice(-5),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Health check
app.get('/', (req, res) => res.json({ message: 'Military Asset Management API is running' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
