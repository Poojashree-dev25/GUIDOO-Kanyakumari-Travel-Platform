import mongoose from 'mongoose';
import { connectDB, getDbStatus } from '../config/db.js';
import { ensureMongoSeeded } from '../services/dataStore.js';

(async () => {
  const connected = await connectDB();
  if (!connected) {
    console.error('[Seed] Cannot run persistent seed because MongoDB is unreachable.');
    process.exit(1);
  }
  await ensureMongoSeeded();
  console.log(`[Seed] Completed Kanyakumari district seed on ${getDbStatus().database}.`);
  await mongoose.disconnect();
  process.exit(0);
})();
