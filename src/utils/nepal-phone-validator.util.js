/**
 * @file src/utils/nepal-phone-validator.util.js
 * @description Validates and normalizes Nepal mobile phone numbers (98/97 + 8 digits).
 * @layer Util
 * @usedBy CheckoutController and ContactStepView.
 */

const NEPAL_MOBILE_REGEX = /^(98|97)\d{8}$/;

/**
 * Strips whitespace, hyphens, and optional +977 / 977 prefix from a phone string.
 * @param {string} rawPhone - User-entered phone string.
 * @returns {string} Normalized 10-digit candidate string.
 */
export function normalizeNepalPhone(rawPhone) {
  const digitsOnly = String(rawPhone ?? '').replace(/[\s\-()]/g, '');
  if (digitsOnly.startsWith('+977')) {
    return digitsOnly.slice(4);
  }
  if (digitsOnly.startsWith('977') && digitsOnly.length === 13) {
    return digitsOnly.slice(3);
  }
  return digitsOnly;
}

/**
 * Validates whether a phone string is a valid 10-digit Nepal mobile number starting with 98 or 97.
 * @param {string} rawPhone - User-entered phone number.
 * @returns {{ valid: boolean, normalized: string, error: string }} Validation result object.
 */
export function validateNepalPhone(rawPhone) {
  const normalized = normalizeNepalPhone(rawPhone);

  if (!normalized) {
    return {
      valid: false,
      normalized: '',
      error: 'Mobile number is required.',
    };
  }

  if (!NEPAL_MOBILE_REGEX.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'Enter a valid 10-digit Nepali mobile number starting with 98 or 97.',
    };
  }

  return {
    valid: true,
    normalized,
    error: '',
  };
}
