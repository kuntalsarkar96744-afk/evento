const crypto = require('crypto');
require('dotenv').config();

const NODE_ENV = process.env.NODE_ENV || 'development';
const PORT = Number(process.env.PORT) || 3001;
const MONGODB_URL = process.env.MONGODB_URL || '';

function resolveJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET.trim();
  }
  if (NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable (min 16 chars) is required in production.');
  }
  // Stable dev fallback derived from MONGODB_URL so tokens survive nodemon reloads locally
  console.warn('[auth] JWT_SECRET not set in server/.env; using development fallback secret.');
  return crypto
    .createHash('sha256')
    .update(`${MONGODB_URL || 'evento-local'}::dev-jwt-secret`)
    .digest('hex');
}

const CLIENT_ORIGINS = (process.env.CLIENT_URL || 'http://localhost:3000,http://127.0.0.1:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

module.exports = {
  NODE_ENV,
  PORT,
  MONGODB_URL,
  JWT_SECRET: resolveJwtSecret(),
  JWT_EXPIRES_IN_SECONDS: 60 * 60 * 24 * 7, // 7 days
  CLIENT_ORIGINS,
};
