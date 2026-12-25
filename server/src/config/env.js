import dotenv from 'dotenv';
dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/guidoo_kanyakumari',
  jwtSecret: process.env.JWT_SECRET || 'guidoo_dev_secret_change_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  aiProvider: (process.env.AI_PROVIDER || 'none').toLowerCase(),
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@guidoo.local',
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || 'ChangeMeAdmin!2026',
};
