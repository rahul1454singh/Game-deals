/**
 * @file backend/src/middleware/security.middleware.js
 * @description Production security hardening: Helmet headers, NoSQL injection sanitization, HTTP parameter pollution protection, and route-tiered rate limiters.
 */

import mongoSanitize from 'express-mongo-sanitize';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import hpp from 'hpp';

/**
 * Creates a JSON rate limiter with standard RateLimit headers.
 * @param {{ windowMs: number, max: number, message: string }} options - Limiter settings.
 * @returns {import('express-rate-limit').RateLimitRequestHandler} Configured rate limiter middleware.
 */
function buildRateLimiter({ windowMs, max, message }) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: message,
      code: 'RATE_LIMITED',
    },
  });
}

/**
 * Applies HTTP transport and security response headers (Helmet + proxy trust + hidden X-Powered-By).
 * @param {import('express').Express} app - Express application instance.
 * @returns {void}
 */
export function applyHttpHardening(app) {
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      // Allow cross-origin loading of uploaded product/brand images from frontend dev/prod domains
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      // CSP is disabled for API responses; if enabled later, ensure img-src includes 'self' data: for SVG CAPTCHA
      contentSecurityPolicy: false,
    })
  );
}

/**
 * Applies request sanitization AFTER body parsers (`express.json`/`express.urlencoded`) so `req.body`,
 * `req.query`, and `req.params` are all scrubbed against MongoDB `$` operators and parameter pollution.
 * @param {import('express').Express} app - Express application instance.
 * @returns {void}
 */
export function applyInputSanitization(app) {
  app.use(
    mongoSanitize({
      allowDots: true,
      replaceWith: '_',
    })
  );

  app.use(hpp());
}

/**
 * Creates tiered API rate limiters so brute-force login, CAPTCHA fetches, checkout spam, and admin traffic are throttled independently.
 * @param {{ apiMax?: number, authMax?: number, captchaMax?: number, orderMax?: number, adminMax?: number }} [overrides={}] - Optional overrides for testing.
 * @returns {{
 *   apiLimiter: import('express-rate-limit').RateLimitRequestHandler,
 *   authLimiter: import('express-rate-limit').RateLimitRequestHandler,
 *   captchaLimiter: import('express-rate-limit').RateLimitRequestHandler,
 *   orderLimiter: import('express-rate-limit').RateLimitRequestHandler,
 *   adminLimiter: import('express-rate-limit').RateLimitRequestHandler
 * }} Rate limiter middleware map.
 */
export function createRateLimiters(overrides = {}) {
  return {
    apiLimiter: buildRateLimiter({
      windowMs: 15 * 60 * 1000,
      max: overrides.apiMax || 300,
      message: 'Too many requests from this IP. Please slow down and try again shortly.',
    }),
    authLimiter: buildRateLimiter({
      windowMs: 15 * 60 * 1000,
      max: overrides.authMax || 12,
      message: 'Too many login or registration attempts. Please wait 15 minutes and try again.',
    }),
    captchaLimiter: buildRateLimiter({
      windowMs: 15 * 60 * 1000,
      max: overrides.captchaMax || 60,
      message: 'Too many verification code requests. Please wait a few minutes and try again.',
    }),
    orderLimiter: buildRateLimiter({
      windowMs: 15 * 60 * 1000,
      max: overrides.orderMax || 30,
      message: 'Too many checkout or payment requests. Please try again in a few minutes.',
    }),
    adminLimiter: buildRateLimiter({
      windowMs: 15 * 60 * 1000,
      max: overrides.adminMax || 200,
      message: 'Admin rate limit reached. Please wait a moment before continuing.',
    }),
  };
}
