require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/user');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/military_assets';

const users = [
  { username: 'admin', password: 'admin123', role: 'Admin', base: null },
  { username: 'commander1', password: 'cmd123', role: 'Base Commander', base: 'Alpha Base' },
  { username: 'commander2', password: 'cmd123', role: 'Base Commander', base: 'Bravo Base' },
  { username: 'logistics1', password: 'log123', role: 'Logistics Officer', base: null },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  for (const u of users) {
    const existing = await User.findOne({ username: u.username });
    if (!existing) {
      await new User(u).save();
      console.log(`Created user: ${u.username} (${u.role})`);
    } else {
      console.log(`User already exists: ${u.username}`);
    }
  }

  console.log('\nSeed complete. Login credentials:');
  console.log('  Admin         → admin / admin123');
  console.log('  Base Commander→ commander1 / cmd123 (Alpha Base)');
  console.log('  Base Commander→ commander2 / cmd123 (Bravo Base)');
  console.log('  Logistics     → logistics1 / log123');
  mongoose.disconnect();
}

seed().catch(console.error);
