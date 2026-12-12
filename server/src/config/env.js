import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mongoUri = process.env.MONGO_URI || '';
const dbMode = process.env.DB_MODE || (mongoUri ? 'mongo' : 'json');

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3006,
  dbMode,
  dbFile: process.env.DB_FILE || path.resolve(__dirname, '../../data/db.json'),
  mongoUri: mongoUri || 'mongodb://localhost:27017/news_magazine',
  jwtSecret: process.env.JWT_SECRET || 'dev-news-secret-change-in-prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
};
