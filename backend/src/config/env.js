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

const clientOrigins = String(process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:4173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const adminSeedEmail = String(process.env.ADMIN_EMAIL || 'admin@gamedeals.com.np')
  .trim()
  .toLowerCase();

const smtpPort = Number(process.env.SMTP_PORT) || 587;
const rawSmtpSecure = String(process.env.SMTP_SECURE || '').trim().toLowerCase();
const smtpSecure = rawSmtpSecure ? rawSmtpSecure === 'true' : smtpPort === 465;
const smtpService = String(process.env.SMTP_SERVICE || '').trim();
const smtpHost = String(process.env.SMTP_HOST || '').trim();
const smtpUser = String(process.env.SMTP_USER || '').trim();
const smtpPass = String(process.env.SMTP_PASS || '').trim();
const ownerEmails = String(
  process.env.OWNER_NOTIFICATION_EMAIL ||
    process.env.ADMIN_ORDER_EMAIL ||
    process.env.ADMIN_EMAIL ||
    smtpUser ||
    ''
)
  .split(',')
  .map((email) => email.trim().toLowerCase())
  .filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));

export const env = Object.freeze({
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  mongodbUri: isPlaceholderMongoUri ? '' : rawMongoUri,
  isMongoConfigured: !isPlaceholderMongoUri,
  jwtSecret: process.env.JWT_SECRET || 'gamedeals-dev-jwt-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigins,
  adminSeed: {
    name: process.env.ADMIN_NAME || 'GAME DEALS Admin',
    email: adminSeedEmail,
    password: process.env.ADMIN_PASSWORD || 'ChangeMeAdmin@123',
  },
  payment: {
    mode: process.env.PAYMENT_MODE || 'setup',
    esewaMerchantCode: process.env.ESEWA_MERCHANT_CODE || '',
    khaltiSecretKey: process.env.KHALTI_SECRET_KEY || '',
    fonepayMerchantId: process.env.FONEPAY_MERCHANT_ID || '',
  },
  smtp: {
    service: smtpService,
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    user: smtpUser,
    pass: smtpPass,
    fromName: String(process.env.SMTP_FROM_NAME || 'GAME DEALS Nepal').trim(),
    fromEmail: String(process.env.SMTP_FROM_EMAIL || smtpUser || 'no-reply@gamedeals.com.np').trim(),
    ownerEmails,
    storeBaseUrl: String(process.env.STORE_BASE_URL || clientOrigins[0] || 'http://localhost:5173')
      .trim()
      .replace(/\/+$/, ''),
    sendCustomerCopy:
      String(process.env.SMTP_SEND_CUSTOMER_COPY || 'false').trim().toLowerCase() === 'true',
  },
});
