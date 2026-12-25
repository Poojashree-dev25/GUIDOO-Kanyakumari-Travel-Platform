import mongoose from 'mongoose';
import { env } from './env.js';

let isMongoConnected = false;

export const getDbStatus = () => ({
  connected: isMongoConnected,
  mode: isMongoConnected ? 'mongodb' : 'in-memory-fallback',
  database: isMongoConnected ? mongoose.connection.name : 'guidoo_memory_preview',
});

export async function connectDB() {
  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 2500,
      connectTimeoutMS: 2500,
    });
    isMongoConnected = true;
    console.log(`[DB] Connected to MongoDB: ${mongoose.connection.name}`);
    return true;
  } catch (err) {
    isMongoConnected = false;
    console.warn(
      `[DB] MongoDB not reachable at ${env.mongodbUri} (${err.message}).\n` +
        `[DB] Starting in-memory fallback store seeded with Kanyakumari data so the API remains functional for preview.\n` +
        `[DB] Start MongoDB and run "npm run seed" for persistent production storage.`
    );
    return false;
  }
}
