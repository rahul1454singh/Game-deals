/**
 * @file src/models/user.model.js
 * @description User session @typedef definition and credential format validation rules.
 * @layer Model
 * @usedBy AuthService, AuthController, and Account Views.
 */

/**
 * @typedef {object} UserProfile
 * @property {string} id - User identifier.
 * @property {string} name - Display name.
 * @property {string} email - Email address.
 * @property {'customer'|'admin'} [role] - Account authorization role.
 * @property {'email'|'google'} provider - Authentication method used.
 * @property {string} createdAt - ISO timestamp of account/session creation.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates email and password fields for login or registration.
 * @param {object} credentials - Form input fields.
 * @param {string} credentials.email - User email.
 * @param {string} credentials.password - User password.
 * @param {string} [credentials.name] - Display name (required during signup).
 * @param {boolean} [isSignup] - Whether validating account creation.
 * @returns {{ valid: boolean, errors: Record<string, string> }} Field-level validation result.
 */
export function validateAuthCredentials({ email, password, name = '' }, isSignup = false) {
  const errors = {};

  if (isSignup && name.trim().length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }

  if (!EMAIL_PATTERN.test(String(email ?? '').trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (String(password ?? '').length < 6) {
    errors.password = 'Password must be at least 6 characters long.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
