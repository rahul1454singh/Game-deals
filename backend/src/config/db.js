/**
 * @file backend/src/config/db.js
 * @description MongoDB Atlas connection manager with SRV DNS loopback fallback and graceful status reporting.
 */

import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);

/**
 * Ensures Node's c-ares resolver has reachable public DNS servers for `mongodb+srv://` lookups
 * when the host reports only loopback (`127.0.0.1` / `::1`) which causes `querySrv ECONNREFUSED` on Windows.
 * @returns {void}
 */
function ensureReliableSrvDns() {
  if (!env.mongodbUri.startsWith('mongodb+srv://')) return;
  const current = dns.getServers();
  const isLoopbackOnly =
    current.length === 0 || current.every((ip) => ip === '127.0.0.1' || ip === '::1');
  if (isLoopbackOnly) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
}

/**
 * Connects Mongoose to the configured MongoDB Atlas URI.
 * Returns false cleanly if MONGODB_URI is not configured yet so the developer receives clear setup instructions.
 * @returns {Promise<boolean>} True if connected to MongoDB.
 */
export async function connectDatabase() {
  if (!env.isMongoConfigured) {
    console.warn(
      '[DB] MONGODB_URI is not configured yet. Copy backend/.env.example to backend/.env and add your MongoDB Atlas URI.'
    );
    return false;
  }

  ensureReliableSrvDns();

  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 10000,
    });
  } catch (err) {
    if (err?.syscall === 'querySrv' && env.mongodbUri.startsWith('mongodb+srv://')) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      await mongoose.connect(env.mongodbUri, {
        serverSelectionTimeoutMS: 10000,
      });
    } else {
      throw err;
    }
  }

  console.log('[DB] Connected to MongoDB Atlas successfully.');
  return true;
}

/**
 * Returns true when Mongoose currently holds an active database connection.
 * @returns {boolean} Database connection status.
 */
export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}
