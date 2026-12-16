/**
 * @file backend/src/config/env.js
 * @description Centralized environment variable configuration for the GAME DEALS Express backend.
 */

import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, '..', '..');

dotenv.config({ path: path.join(backendRoot, '.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const rawMongoUri = String(process.env.MONGODB_URI || '').trim();
const isPlaceholderMongoUri =
  !rawMongoUri || rawMongoUri.includes('<username>') || rawMongoUri.includes('<cluster-url>');

const WEAK_SECRETS = new Set([
  'change-this-to-a-long-random-secret-key',
  'gamedeals-dev-jwt-secret-change-me',
]);

if (
  nodeEnv === 'production' &&
  (!process.env.JWT_SECRET ||
    WEAK_SECRETS.has(String(process.env.JWT_SECRET).trim()) ||
    String(process.env.JWT_SECRET).trim().length < 24)
) {
  throw new Error('A strong custom JWT_SECRET (24+ chars) must be configured in production.');
}

export const env = Object.freeze({
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  mongodbUri: isPlaceholderMongoUri ? '' : rawMongoUri,
  isMongoConfigured: !isPlaceholderMongoUri,
  jwtSecret: process.env.JWT_SECRET || 'gamedeals-dev-jwt-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigins: String(process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:4173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  adminSeed: {
    name: process.env.ADMIN_NAME || 'GAME DEALS Admin',
    email: String(process.env.ADMIN_EMAIL || 'admin@gamedeals.com.np')
      .trim()
      .toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'ChangeMeAdmin@123',
  },
  payment: {
    mode: process.env.PAYMENT_MODE || 'setup',
    esewaMerchantCode: process.env.ESEWA_MERCHANT_CODE || '',
    khaltiSecretKey: process.env.KHALTI_SECRET_KEY || '',
    fonepayMerchantId: process.env.FONEPAY_MERCHANT_ID || '',
  },
});
