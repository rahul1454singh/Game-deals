/**
 * @file backend/src/middleware/auth.middleware.js
 * @description JWT authentication, optional user hydration, admin authorization, and DB readiness middleware.
 */

import jwt from 'jsonwebtoken';
import { isDatabaseConnected } from '../config/db.js';
import { env } from '../config/env.js';
import { UserModel } from '../models/user.model.js';

/**
 * Ensures MongoDB Atlas is connected before running database-backed route handlers.
 * @param {import('express').Request} _req - Express request.
 * @param {import('express').Response} res - Express response.
 * @param {import('express').NextFunction} next - Express next callback.
 * @returns {void}
 */
export function requireDatabase(_req, res, next) {
  if (!isDatabaseConnected()) {
    res.status(503).json({
      error:
        'MongoDB Atlas is not connected yet. Add your MONGODB_URI to backend/.env and restart the backend.',
      code: 'DB_NOT_CONNECTED',
    });
    return;
  }
  next();
}

/**
 * Extracts and verifies a Bearer JWT token when present without rejecting anonymous requests.
 * @param {import('express').Request} req - Express request.
 * @param {import('express').Response} _res - Express response.
 * @param {import('express').NextFunction} next - Express next callback.
 * @returns {Promise<void>}
 */
export async function attachOptionalUser(req, _res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    req.user = null;
    next();
    return;
  }

  const token = header.slice(7).trim();
  if (!token) {
    req.user = null;
    next();
    return;
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    if (isDatabaseConnected() && decoded?.id) {
      const dbUser = await UserModel.findOne({ id: decoded.id });
      req.user = dbUser ? dbUser.toJSON() : null;
    } else {
      req.user = decoded || null;
    }
  } catch {
    req.user = null;
  }
  next();
}

/**
 * Rejects unauthenticated requests with 401 Unauthorized.
 * @param {import('express').Request} req - Express request.
 * @param {import('express').Response} res - Express response.
 * @param {import('express').NextFunction} next - Express next callback.
 * @returns {Promise<void>}
 */
export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return;
  }

  const token = header.slice(7).trim();
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    if (isDatabaseConnected()) {
      const dbUser = await UserModel.findOne({ id: decoded.id });
      if (!dbUser) {
        res.status(401).json({ error: 'Session is no longer valid. Please log in again.' });
        return;
      }
      req.user = dbUser.toJSON();
    } else {
      req.user = decoded;
    }
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session token. Please log in again.' });
  }
}

/**
 * Restricts route access strictly to users with role === 'admin'.
 * @param {import('express').Request} req - Express request.
 * @param {import('express').Response} res - Express response.
 * @param {import('express').NextFunction} next - Express next callback.
 * @returns {void}
 */
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ error: 'Admin access required.' });
    return;
  }
  next();
}
